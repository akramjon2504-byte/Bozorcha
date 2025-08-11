import { 
  users, sellers, categories, products, cartItems, orders, orderItems, blogPosts, reviews,
  type User, type InsertUser, type Seller, type InsertSeller, type Category, type InsertCategory,
  type Product, type InsertProduct, type CartItem, type InsertCartItem, type Order, type InsertOrder,
  type OrderItem, type InsertOrderItem, type BlogPost, type InsertBlogPost, type Review, type InsertReview
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, ilike, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Sellers
  getSeller(id: string): Promise<(Seller & { user: User }) | undefined>;
  getSellerByUserId(userId: string): Promise<Seller | undefined>;
  createSeller(seller: InsertSeller): Promise<Seller>;
  getFeaturedSellers(): Promise<(Seller & { user: User })[]>;

  // Categories
  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Products
  getProducts(filters?: { categoryId?: string; sellerId?: string; search?: string; limit?: number }): Promise<(Product & { seller: Seller & { user: User }; category: Category })[]>;
  getProduct(id: string): Promise<(Product & { seller: Seller & { user: User }; category: Category; reviews: (Review & { user: User })[] }) | undefined>;
  getFeaturedProducts(): Promise<(Product & { seller: Seller & { user: User }; category: Category })[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  generateProductDescription(name: string, category: string): Promise<string>;

  // Cart
  getCartItems(userId: string): Promise<(CartItem & { product: Product & { seller: Seller & { user: User } } })[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, quantity: number): Promise<CartItem>;
  removeFromCart(id: string): Promise<void>;
  clearCart(userId: string): Promise<void>;

  // Orders
  getOrders(userId?: string): Promise<(Order & { items: (OrderItem & { product: Product })[] })[]>;
  getOrder(id: string): Promise<(Order & { items: (OrderItem & { product: Product })[] }) | undefined>;
  createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order>;

  // Blog
  getBlogPosts(limit?: number): Promise<BlogPost[]>;
  getBlogPost(id: string): Promise<BlogPost | undefined>;
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  generateBlogPost(topic: string, category: string): Promise<{ title: string; content: string; excerpt: string }>;

  // Reviews
  createReview(review: InsertReview): Promise<Review>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Sellers
  async getSeller(id: string): Promise<(Seller & { user: User }) | undefined> {
    const [seller] = await db
      .select()
      .from(sellers)
      .leftJoin(users, eq(sellers.userId, users.id))
      .where(eq(sellers.id, id));

    if (!seller || !seller.users) return undefined;
    
    return {
      ...seller.sellers,
      user: seller.users,
    };
  }

  async getSellerByUserId(userId: string): Promise<Seller | undefined> {
    const [seller] = await db.select().from(sellers).where(eq(sellers.userId, userId));
    return seller;
  }

  async createSeller(insertSeller: InsertSeller): Promise<Seller> {
    const [seller] = await db.insert(sellers).values(insertSeller).returning();
    return seller;
  }

  async getFeaturedSellers(): Promise<(Seller & { user: User })[]> {
    const result = await db
      .select()
      .from(sellers)
      .leftJoin(users, eq(sellers.userId, users.id))
      .where(and(eq(sellers.isVerified, true), eq(users.isActive, true)))
      .orderBy(desc(sellers.rating))
      .limit(6);

    return result.map(row => ({
      ...row.sellers,
      user: row.users!,
    }));
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).where(eq(categories.isActive, true));
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(insertCategory).returning();
    return category;
  }

  // Products
  async getProducts(filters: { categoryId?: string; sellerId?: string; search?: string; limit?: number } = {}): Promise<(Product & { seller: Seller & { user: User }; category: Category })[]> {
    let query = db
      .select()
      .from(products)
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .leftJoin(users, eq(sellers.userId, users.id))
      .leftJoin(categories, eq(products.categoryId, categories.id));

    const conditions = [eq(products.isActive, true)];

    if (filters.categoryId) {
      conditions.push(eq(products.categoryId, filters.categoryId));
    }

    if (filters.sellerId) {
      conditions.push(eq(products.sellerId, filters.sellerId));
    }

    if (filters.search) {
      conditions.push(ilike(products.name, `%${filters.search}%`));
    }

    query = query.where(and(...conditions));

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    query = query.orderBy(desc(products.createdAt));

    const result = await query;

    return result.map(row => ({
      ...row.products,
      seller: {
        ...row.sellers!,
        user: row.users!,
      },
      category: row.categories!,
    }));
  }

  async getProduct(id: string): Promise<(Product & { seller: Seller & { user: User }; category: Category; reviews: (Review & { user: User })[] }) | undefined> {
    const [productResult] = await db
      .select()
      .from(products)
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .leftJoin(users, eq(sellers.userId, users.id))
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.id, id));

    if (!productResult) return undefined;

    const reviewsResult = await db
      .select()
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.productId, id))
      .orderBy(desc(reviews.createdAt));

    return {
      ...productResult.products,
      seller: {
        ...productResult.sellers!,
        user: productResult.users!,
      },
      category: productResult.categories!,
      reviews: reviewsResult.map(row => ({
        ...row.reviews,
        user: row.users!,
      })),
    };
  }

  async getFeaturedProducts(): Promise<(Product & { seller: Seller & { user: User }; category: Category })[]> {
    const result = await db
      .select()
      .from(products)
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .leftJoin(users, eq(sellers.userId, users.id))
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.isActive, true), eq(products.isFeatured, true)))
      .orderBy(desc(products.rating))
      .limit(8);

    return result.map(row => ({
      ...row.products,
      seller: {
        ...row.sellers!,
        user: row.users!,
      },
      category: row.categories!,
    }));
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(insertProduct).returning();
    return product;
  }

  async generateProductDescription(name: string, category: string): Promise<string> {
    // This would use OpenAI to generate description
    return `AI-generated description for ${name} in ${category} category`;
  }

  // Cart
  async getCartItems(userId: string): Promise<(CartItem & { product: Product & { seller: Seller & { user: User } } })[]> {
    const result = await db
      .select()
      .from(cartItems)
      .leftJoin(products, eq(cartItems.productId, products.id))
      .leftJoin(sellers, eq(products.sellerId, sellers.id))
      .leftJoin(users, eq(sellers.userId, users.id))
      .where(eq(cartItems.userId, userId))
      .orderBy(desc(cartItems.createdAt));

    return result.map(row => ({
      ...row.cart_items,
      product: {
        ...row.products!,
        seller: {
          ...row.sellers!,
          user: row.users!,
        },
      },
    }));
  }

  async addToCart(insertCartItem: InsertCartItem): Promise<CartItem> {
    const [cartItem] = await db.insert(cartItems).values(insertCartItem).returning();
    return cartItem;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem> {
    const [cartItem] = await db
      .update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, id))
      .returning();
    return cartItem;
  }

  async removeFromCart(id: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  // Orders
  async getOrders(userId?: string): Promise<(Order & { items: (OrderItem & { product: Product })[] })[]> {
    let query = db.select().from(orders);
    
    if (userId) {
      query = query.where(eq(orders.userId, userId));
    }

    query = query.orderBy(desc(orders.createdAt));

    const ordersResult = await query;

    const ordersWithItems = await Promise.all(
      ordersResult.map(async (order) => {
        const itemsResult = await db
          .select()
          .from(orderItems)
          .leftJoin(products, eq(orderItems.productId, products.id))
          .where(eq(orderItems.orderId, order.id));

        return {
          ...order,
          items: itemsResult.map(row => ({
            ...row.order_items,
            product: row.products!,
          })),
        };
      })
    );

    return ordersWithItems;
  }

  async getOrder(id: string): Promise<(Order & { items: (OrderItem & { product: Product })[] }) | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order) return undefined;

    const itemsResult = await db
      .select()
      .from(orderItems)
      .leftJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, id));

    return {
      ...order,
      items: itemsResult.map(row => ({
        ...row.order_items,
        product: row.products!,
      })),
    };
  }

  async createOrder(insertOrder: InsertOrder, items: InsertOrderItem[]): Promise<Order> {
    const [order] = await db.insert(orders).values(insertOrder).returning();
    
    await db.insert(orderItems).values(
      items.map(item => ({ ...item, orderId: order.id }))
    );

    return order;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [order] = await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  // Blog
  async getBlogPosts(limit = 10): Promise<BlogPost[]> {
    return await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.isPublished, true))
      .orderBy(desc(blogPosts.createdAt))
      .limit(limit);
  }

  async getBlogPost(id: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id));
    return post;
  }

  async createBlogPost(insertBlogPost: InsertBlogPost): Promise<BlogPost> {
    const [post] = await db.insert(blogPosts).values(insertBlogPost).returning();
    return post;
  }

  async generateBlogPost(topic: string, category: string): Promise<{ title: string; content: string; excerpt: string }> {
    // This would use OpenAI to generate blog content
    return {
      title: `AI-generated title about ${topic}`,
      content: `AI-generated content about ${topic} in ${category}`,
      excerpt: `AI-generated excerpt about ${topic}`,
    };
  }

  // Reviews
  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(insertReview).returning();
    
    // Update product rating
    const reviewsResult = await db
      .select()
      .from(reviews)
      .where(eq(reviews.productId, insertReview.productId));
    
    const avgRating = reviewsResult.reduce((sum, r) => sum + r.rating, 0) / reviewsResult.length;
    
    await db
      .update(products)
      .set({ 
        rating: avgRating.toFixed(2),
        totalReviews: reviewsResult.length
      })
      .where(eq(products.id, insertReview.productId));

    return review;
  }
}

export const storage = new DatabaseStorage();
