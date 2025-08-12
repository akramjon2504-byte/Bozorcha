import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { generateProductDescription, generateBlogPost, generateChatbotResponse } from "./openai";
import { 
  insertProductSchema, insertOrderSchema, insertReviewSchema, insertUserSchema, 
  insertSellerSchema, insertCategorySchema, insertBlogPostSchema, insertPaymentSchema,
  insertChatMessageSchema, insertFileUploadSchema, loginSchema, registerSchema
} from "@shared/schema";
import { z } from "zod";
import crypto from "crypto";

// Authentication middleware
async function authenticateUser(req: any, res: any, next: any) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ message: "Token talab qilinadi" });
  }

  const session = await storage.getSessionByToken(token);
  if (!session) {
    return res.status(401).json({ message: "Yaroqsiz token" });
  }

  req.user = session.user;
  next();
}

// Admin middleware
async function requireAdmin(req: any, res: any, next: any) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: "Admin huquqlari kerak" });
  }
  next();
}

// File upload configuration
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueName = crypto.randomUUID() + path.extname(file.originalname);
      cb(null, uniqueName);
    }
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Faqat rasm fayllari ruxsat etilgan'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use('/uploads', express.static('./uploads'));

  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "Bu email allaqachon ro'yxatdan o'tgan" });
      }

      const existingUsername = await storage.getUserByUsername(userData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Bu username allaqachon band" });
      }

      // Hash password
      const hashedPassword = await storage.hashPassword(userData.password);
      
      // Create user
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Create session token
      const token = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      
      await storage.createSession({
        userId: user.id,
        token,
        expiresAt,
      });

      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ message: "Ro'yxatdan o'tishda xatolik" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { login, password } = loginSchema.parse(req.body);
      
      // Find user by email or username
      let user = await storage.getUserByEmail(login);
      if (!user) {
        user = await storage.getUserByUsername(login);
      }

      if (!user) {
        return res.status(401).json({ message: "Noto'g'ri login ma'lumotlari" });
      }

      // Verify password
      const isValidPassword = await storage.verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Noto'g'ri login ma'lumotlari" });
      }

      // Delete old sessions
      await storage.deleteUserSessions(user.id);

      // Create new session
      const token = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      
      await storage.createSession({
        userId: user.id,
        token,
        expiresAt,
      });

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ message: "Kirish jarayonida xatolik" });
    }
  });

  app.post("/api/auth/logout", authenticateUser, async (req: any, res) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (token) {
        await storage.deleteSession(token);
      }
      res.json({ message: "Muvaffaqiyatli chiqish" });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ message: "Chiqishda xatolik" });
    }
  });

  app.get("/api/auth/me", authenticateUser, async (req: any, res) => {
    try {
      const { password, ...userWithoutPassword } = req.user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Get current user error:", error);
      res.status(500).json({ message: "Foydalanuvchi ma'lumotlarini olishda xatolik" });
    }
  });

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

  // Payment routes
  app.post("/api/payments", authenticateUser, async (req: any, res) => {
    try {
      const paymentData = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment({
        ...paymentData,
        userId: req.user.id,
      });
      res.json(payment);
    } catch (error) {
      console.error("Create payment error:", error);
      res.status(400).json({ message: "To'lov yaratishda xatolik" });
    }
  });

  app.get("/api/payments/:id", authenticateUser, async (req: any, res) => {
    try {
      const payment = await storage.getPayment(req.params.id);
      if (!payment) {
        return res.status(404).json({ message: "To'lov topilmadi" });
      }
      
      // Check if user owns this payment
      if (payment.userId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: "Ruxsat berilmagan" });
      }
      
      res.json(payment);
    } catch (error) {
      console.error("Get payment error:", error);
      res.status(500).json({ message: "To'lov ma'lumotlarini olishda xatolik" });
    }
  });

  app.patch("/api/payments/:id/status", authenticateUser, requireAdmin, async (req: any, res) => {
    try {
      const { status, providerTransactionId } = req.body;
      const payment = await storage.updatePaymentStatus(req.params.id, status, providerTransactionId);
      res.json(payment);
    } catch (error) {
      console.error("Update payment status error:", error);
      res.status(400).json({ message: "To'lov holatini yangilashda xatolik" });
    }
  });

  // File upload routes
  app.post("/api/upload", authenticateUser, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "Fayl tanlanmadi" });
      }

      const fileUpload = await storage.createFileUpload({
        userId: req.user.id,
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        url: `/uploads/${req.file.filename}`,
        entityType: req.body.entityType || null,
        entityId: req.body.entityId || null,
      });

      res.json(fileUpload);
    } catch (error) {
      console.error("File upload error:", error);
      res.status(500).json({ message: "Fayl yuklashda xatolik" });
    }
  });

  app.delete("/api/upload/:id", authenticateUser, async (req: any, res) => {
    try {
      const fileUpload = await storage.getFileUpload(req.params.id);
      if (!fileUpload) {
        return res.status(404).json({ message: "Fayl topilmadi" });
      }

      // Check ownership
      if (fileUpload.userId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: "Ruxsat berilmagan" });
      }

      // Delete physical file
      try {
        fs.unlinkSync(path.join('./uploads', fileUpload.filename));
      } catch (fsError) {
        console.warn("Could not delete physical file:", fsError);
      }

      await storage.deleteFileUpload(req.params.id);
      res.json({ message: "Fayl o'chirildi" });
    } catch (error) {
      console.error("Delete file error:", error);
      res.status(500).json({ message: "Faylni o'chirishda xatolik" });
    }
  });

  // Chat routes
  app.get("/api/chat/messages", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const messages = await storage.getChatMessages(limit);
      res.json(messages);
    } catch (error) {
      console.error("Get chat messages error:", error);
      res.status(500).json({ message: "Xabarlarni olishda xatolik" });
    }
  });

  // Initialize WebSocket server variable
  let wss: WebSocketServer;

  app.post("/api/chat/messages", async (req, res) => {
    try {
      const messageData = insertChatMessageSchema.parse(req.body);
      const message = await storage.createChatMessage(messageData);
      
      // Generate bot response if this is a user message
      if (messageData.userId && !messageData.isBot) {
        try {
          const botResponse = await generateChatbotResponse(messageData.message);
          const botMessage = await storage.createBotMessage(botResponse);
          
          // Broadcast to WebSocket clients if available
          if (wss) {
            wss.clients.forEach(client => {
              if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({ type: 'new_message', message: botMessage }));
              }
            });
          }
        } catch (aiError) {
          console.error("Bot response error:", aiError);
        }
      }
      
      // Broadcast to WebSocket clients if available
      if (wss) {
        wss.clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ type: 'new_message', message }));
          }
        });
      }
      
      res.json(message);
    } catch (error) {
      console.error("Create chat message error:", error);
      res.status(400).json({ message: "Xabar yuborishda xatolik" });
    }
  });

  // Admin routes
  app.get("/api/admin/stats", authenticateUser, requireAdmin, async (req: any, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Get admin stats error:", error);
      res.status(500).json({ message: "Statistik ma'lumotlarni olishda xatolik" });
    }
  });

  app.get("/api/admin/logs", authenticateUser, requireAdmin, async (req: any, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const logs = await storage.getAdminLogs(limit);
      res.json(logs);
    } catch (error) {
      console.error("Get admin logs error:", error);
      res.status(500).json({ message: "Admin loglarini olishda xatolik" });
    }
  });

  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      // Simple admin authentication
      if (username === 'admin' && password === 'admin123') {
        const admin = await storage.getUserByUsername('admin');
        if (admin) {
          const token = crypto.randomUUID();
          const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000); // 8 hours
          
          await storage.createSession({
            userId: admin.id,
            token,
            expiresAt,
          });

          // Log admin login
          await storage.createAdminLog({
            adminId: admin.id,
            action: 'LOGIN',
            details: 'Admin panel login',
            ipAddress: req.ip || null,
          });

          const { password: _, ...adminWithoutPassword } = admin;
          res.json({ admin: adminWithoutPassword, token });
        } else {
          res.status(401).json({ message: "Admin topilmadi" });
        }
      } else {
        res.status(401).json({ message: "Noto'g'ri admin ma'lumotlari" });
      }
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ message: "Admin kirish jarayonida xatolik" });
    }
  });

  const httpServer = createServer(app);
  
  // WebSocket server for real-time chat
  wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws) => {
    console.log('New WebSocket connection');
    
    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'chat_message') {
          const chatMessage = await storage.createChatMessage({
            userId: message.userId || null,
            message: message.content,
            isBot: false,
          });
          
          // Broadcast to all clients
          wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(JSON.stringify({ type: 'new_message', message: chatMessage }));
            }
          });
          
          // Generate bot response
          try {
            const botResponse = await generateChatbotResponse(message.content);
            const botMessage = await storage.createBotMessage(botResponse);
            
            // Broadcast bot response
            setTimeout(() => {
              wss.clients.forEach(client => {
                if (client.readyState === WebSocket.OPEN) {
                  client.send(JSON.stringify({ type: 'new_message', message: botMessage }));
                }
              });
            }, 1000);
          } catch (aiError) {
            console.error("Bot response error:", aiError);
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });
  
  return httpServer;
}
