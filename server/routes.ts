import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateProductDescription, generateBlogPost, generateChatbotResponse } from "./openai";
import { insertProductSchema, insertOrderSchema, insertReviewSchema, insertUserSchema, insertSellerSchema, insertCategorySchema, insertBlogPostSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Categories routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Kategoriyalarni yuklashda xatolik yuz berdi" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    try {
      const data = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(data);
      res.json(category);
    } catch (error) {
      res.status(400).json({ message: "Noto'g'ri ma'lumotlar" });
    }
  });

  // Products routes
  app.get("/api/products", async (req, res) => {
    try {
      const { categoryId, sellerId, search, limit } = req.query;
      const products = await storage.getProducts({
        categoryId: categoryId as string,
        sellerId: sellerId as string,
        search: search as string,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Mahsulotlarni yuklashda xatolik yuz berdi" });
    }
  });

  app.get("/api/products/featured", async (req, res) => {
    try {
      const products = await storage.getFeaturedProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Mashhur mahsulotlarni yuklashda xatolik yuz berdi" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Mahsulot topilmadi" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Mahsulotni yuklashda xatolik yuz berdi" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const data = insertProductSchema.parse(req.body);
      
      // Generate AI description if not provided
      if (!data.aiDescription && data.name && data.categoryId) {
        const category = await storage.getCategory(data.categoryId);
        if (category) {
          data.aiDescription = await generateProductDescription(data.name, category.name, data.description || undefined);
        }
      }
      
      const product = await storage.createProduct(data);
      res.json(product);
    } catch (error) {
      res.status(400).json({ message: "Noto'g'ri ma'lumotlar" });
    }
  });

  // Sellers routes
  app.get("/api/sellers", async (req, res) => {
    try {
      const sellers = await storage.getFeaturedSellers(); // For now, return featured sellers for /api/sellers
      res.json(sellers);
    } catch (error) {
      res.status(500).json({ message: "Sotuvchilarni yuklashda xatolik yuz berdi" });
    }
  });

  app.get("/api/sellers/featured", async (req, res) => {
    try {
      const sellers = await storage.getFeaturedSellers();
      res.json(sellers);
    } catch (error) {
      res.status(500).json({ message: "Eng yaxshi sotuvchilarni yuklashda xatolik yuz berdi" });
    }
  });

  app.get("/api/sellers/:id", async (req, res) => {
    try {
      const seller = await storage.getSeller(req.params.id);
      if (!seller) {
        return res.status(404).json({ message: "Sotuvchi topilmadi" });
      }
      res.json(seller);
    } catch (error) {
      res.status(500).json({ message: "Sotuvchini yuklashda xatolik yuz berdi" });
    }
  });

  app.post("/api/sellers", async (req, res) => {
    try {
      const data = insertSellerSchema.parse(req.body);
      const seller = await storage.createSeller(data);
      res.json(seller);
    } catch (error) {
      res.status(400).json({ message: "Noto'g'ri ma'lumotlar" });
    }
  });

  // Cart routes
  app.get("/api/cart", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ message: "Foydalanuvchi ID kerak" });
      }
      
      const cartItems = await storage.getCartItems(userId);
      res.json(cartItems);
    } catch (error) {
      res.status(500).json({ message: "Savatchani yuklashda xatolik yuz berdi" });
    }
  });

  app.post("/api/cart", async (req, res) => {
    try {
      const data = z.object({
        userId: z.string(),
        productId: z.string(),
        quantity: z.number().min(1),
      }).parse(req.body);
      
      const cartItem = await storage.addToCart(data);
      res.json(cartItem);
    } catch (error) {
      res.status(400).json({ message: "Noto'g'ri ma'lumotlar" });
    }
  });

  app.put("/api/cart/:id", async (req, res) => {
    try {
      const { quantity } = z.object({ quantity: z.number().min(1) }).parse(req.body);
      const cartItem = await storage.updateCartItem(req.params.id, quantity);
      res.json(cartItem);
    } catch (error) {
      res.status(400).json({ message: "Noto'g'ri ma'lumotlar" });
    }
  });

  app.delete("/api/cart/:id", async (req, res) => {
    try {
      await storage.removeFromCart(req.params.id);
      res.json({ message: "Mahsulot savatchadan olib tashlandi" });
    } catch (error) {
      res.status(500).json({ message: "Mahsulotni olib tashlashda xatolik yuz berdi" });
    }
  });

  // Orders routes
  app.get("/api/orders", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      const orders = await storage.getOrders(userId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Buyurtmalarni yuklashda xatolik yuz berdi" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Buyurtma topilmadi" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Buyurtmani yuklashda xatolik yuz berdi" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const { order, items } = z.object({
        order: insertOrderSchema,
        items: z.array(z.object({
          productId: z.string(),
          quantity: z.number().min(1),
          price: z.string(),
        })),
      }).parse(req.body);
      
      const itemsWithOrderId = items.map(item => ({
        ...item,
        orderId: '' // Will be set by storage layer
      }));
      const createdOrder = await storage.createOrder(order, itemsWithOrderId);
      
      // Clear user's cart after successful order
      await storage.clearCart(order.userId);
      
      res.json(createdOrder);
    } catch (error) {
      res.status(400).json({ message: "Noto'g'ri ma'lumotlar" });
    }
  });

  // Blog routes
  app.get("/api/blog", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const posts = await storage.getBlogPosts(limit);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: "Blog maqolalarini yuklashda xatolik yuz berdi" });
    }
  });

  app.get("/api/blog/:id", async (req, res) => {
    try {
      const post = await storage.getBlogPost(req.params.id);
      if (!post) {
        return res.status(404).json({ message: "Maqola topilmadi" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ message: "Maqolani yuklashda xatolik yuz berdi" });
    }
  });

  app.post("/api/blog/generate", async (req, res) => {
    try {
      const { topic, category } = z.object({
        topic: z.string(),
        category: z.string(),
      }).parse(req.body);
      
      const blogContent = await generateBlogPost(topic, category);
      
      const post = await storage.createBlogPost({
        title: blogContent.title,
        content: blogContent.content,
        excerpt: blogContent.excerpt,
        category,
        image: blogContent.image,
        isAiGenerated: true,
        isPublished: true,
      });
      
      res.json(post);
    } catch (error) {
      res.status(400).json({ message: "Blog yaratishda xatolik yuz berdi" });
    }
  });

  // Admin routes
  app.post("/api/admin/generate-blog", async (req, res) => {
    try {
      const { topic, category } = z.object({
        topic: z.string(),
        category: z.string()
      }).parse(req.body);
      
      // Gemini yoki OpenAI orqali blog yaratish
      try {
        const { generateBlogWithGemini } = await import("./gemini");
        const blogContent = await generateBlogWithGemini(topic, category);
        
        const blogPost = await storage.createBlogPost({
          title: blogContent.title,
          content: blogContent.content,
          excerpt: blogContent.excerpt,
          category: category,
          image: blogContent.image,
          isAiGenerated: true,
          isPublished: true
        });
        
        res.json(blogPost);
      } catch (geminiError) {
        // Fallback to OpenAI if Gemini fails
        const blogContent = await generateBlogPost(topic, category);
        
        const blogPost = await storage.createBlogPost({
          title: blogContent.title,
          content: blogContent.content,
          excerpt: blogContent.excerpt,
          category: category,
          image: blogContent.image,
          isAiGenerated: true,
          isPublished: true
        });
        
        res.json(blogPost);
      }
    } catch (error) {
      console.error("Blog yaratish xatosi:", error);
      res.status(500).json({ message: "Blog yaratishda xatolik yuz berdi" });
    }
  });

  // Reviews routes
  app.post("/api/reviews", async (req, res) => {
    try {
      const data = insertReviewSchema.parse(req.body);
      const review = await storage.createReview(data);
      res.json(review);
    } catch (error) {
      res.status(400).json({ message: "Noto'g'ri ma'lumotlar" });
    }
  });

  // AI routes
  app.post("/api/ai/product-description", async (req, res) => {
    try {
      const { name, category, details } = z.object({
        name: z.string(),
        category: z.string(),
        details: z.string().optional(),
      }).parse(req.body);
      
      const description = await generateProductDescription(name, category, details);
      res.json({ description });
    } catch (error) {
      res.status(400).json({ message: "Tavsif yaratishda xatolik yuz berdi" });
    }
  });

  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, context } = z.object({
        message: z.string(),
        context: z.string().optional(),
      }).parse(req.body);
      
      const response = await generateChatbotResponse(message, context);
      res.json({ response });
    } catch (error) {
      res.status(400).json({ message: "Chatbot javob berishda xatolik yuz berdi" });
    }
  });

  // Users routes (simplified for demo)
  app.post("/api/users", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      const user = await storage.createUser(data);
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: "Noto'g'ri ma'lumotlar" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
