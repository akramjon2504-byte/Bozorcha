import { 
  users, sellers, categories, products, cartItems, orders, orderItems, blogPosts, reviews,
  sessions, payments, chatMessages, fileUploads, adminLogs,
  type User, type InsertUser, type Seller, type InsertSeller, type Category, type InsertCategory,
  type Product, type InsertProduct, type CartItem, type InsertCartItem, type Order, type InsertOrder,
  type OrderItem, type InsertOrderItem, type BlogPost, type InsertBlogPost, type Review, type InsertReview,
  type Session, type InsertSession, type Payment, type InsertPayment, type ChatMessage, type InsertChatMessage,
  type FileUpload, type InsertFileUpload, type AdminLog, type InsertAdminLog
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, ilike, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";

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

  // Authentication
  createSession(session: InsertSession): Promise<Session>;
  getSessionByToken(token: string): Promise<Session & { user: User } | undefined>;
  deleteSession(token: string): Promise<void>;
  deleteUserSessions(userId: string): Promise<void>;
  hashPassword(password: string): Promise<string>;
  verifyPassword(password: string, hash: string): Promise<boolean>;

  // Payments
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPayment(id: string): Promise<Payment | undefined>;
  getPaymentsByOrder(orderId: string): Promise<Payment[]>;
  updatePaymentStatus(id: string, status: string, providerTransactionId?: string): Promise<Payment>;

  // Chat
  getChatMessages(limit?: number): Promise<(ChatMessage & { user?: User })[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  createBotMessage(message: string, metadata?: any): Promise<ChatMessage>;

  // File Uploads
  createFileUpload(upload: InsertFileUpload): Promise<FileUpload>;
  getFileUpload(id: string): Promise<FileUpload | undefined>;
  deleteFileUpload(id: string): Promise<void>;

  // Admin
  createAdminLog(log: InsertAdminLog): Promise<AdminLog>;
  getAdminLogs(limit?: number): Promise<(AdminLog & { admin: User })[]>;
  getStats(): Promise<{
    totalUsers: number;
    totalSellers: number;
    totalProducts: number;
    totalOrders: number;
    totalRevenue: string;
  }>;
}

export class MemoryStorage implements IStorage {
  private users: User[] = [];
  private sellers: Seller[] = [];
  private categories: Category[] = [];
  private products: Product[] = [];
  private cartItems: CartItem[] = [];
  private orders: Order[] = [];
  private orderItems: OrderItem[] = [];
  private blogPosts: BlogPost[] = [];
  private reviews: Review[] = [];
  private sessions: Session[] = [];
  private payments: Payment[] = [];
  private chatMessages: ChatMessage[] = [];
  private fileUploads: FileUpload[] = [];
  private adminLogs: AdminLog[] = [];

  constructor() {
    this.seedData();
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private seedData() {
    // Seed categories
    const categoryData = [
      { id: "cat1", name: "Mevalar", description: "Yangi va mazali mevalar", icon: "🍎", color: "#FF6B6B", isActive: true },
      { id: "cat2", name: "Sabzavotlar", description: "Organik sabzavotlar", icon: "🥕", color: "#4ECDC4", isActive: true },
      { id: "cat3", name: "Non mahsulotlari", description: "Yangi pishirilgan nonlar", icon: "🍞", color: "#FFE66D", isActive: true },
      { id: "cat4", name: "Sut mahsulotlari", description: "Tabiiy sut mahsulotlari", icon: "🥛", color: "#A8E6CF", isActive: true },
    ];
    this.categories = categoryData;

    // Seed users (including admin)
    const userData = [
      { id: "user1", username: "ali_fermer", email: "ali@example.com", password: "password123", fullName: "Ali Karimov", phone: "+998901234567", avatar: null, role: "seller", isActive: true, createdAt: new Date() },
      { id: "user2", username: "fatima_oshpaz", email: "fatima@example.com", password: "password123", fullName: "Fatima Rahimova", phone: "+998901234568", avatar: null, role: "seller", isActive: true, createdAt: new Date() },
      { id: "user3", username: "customer1", email: "customer@example.com", password: "password123", fullName: "Bobijon Toshpulatov", phone: "+998901234569", avatar: null, role: "customer", isActive: true, createdAt: new Date() },
      { id: "admin1", username: "admin", email: "admin@bozorcha.uz", password: "admin123", fullName: "Admin Bozorcha", phone: "+998900000000", avatar: null, role: "admin", isActive: true, createdAt: new Date() },
    ];
    this.users = userData;

    // Seed sellers
    const sellerData = [
      { id: "seller1", userId: "user1", businessName: "Ali Organic Farm", description: "Organik mevalar va sabzavotlar", specialization: "Organik qishloq xo'jaligi", experience: 5, rating: "4.8", totalReviews: 120, isVerified: true, createdAt: new Date() },
      { id: "seller2", userId: "user2", businessName: "Fatima's Kitchen", description: "An'anaviy non va shirinliklar", specialization: "Non va qandolat", experience: 8, rating: "4.9", totalReviews: 95, isVerified: true, createdAt: new Date() },
    ];
    this.sellers = sellerData;

    // Seed products
    const productData = [
      { id: "prod1", sellerId: "seller1", categoryId: "cat1", name: "Organik olma", description: "Yangi yig'ilgan organik olmalar", aiDescription: "Bu organik olmalar tabiiy muhitda o'stirilgan bo'lib, har qanday kimyoviy o'g'itlardan foydalanilmagan.", price: "15000", originalPrice: "18000", images: ["https://images.unsplash.com/photo-1568702846914-96b305d2aaeb"], isOrganic: true, isNew: true, isFeatured: true, stock: 100, rating: "4.7", totalReviews: 45, isActive: true, createdAt: new Date() },
      { id: "prod2", sellerId: "seller1", categoryId: "cat2", name: "Yangi sabzi", description: "Bog'dan to'g'ri olingan yangi sabzi", aiDescription: "Ushbu sabzilar organik usulda o'stirilgan bo'lib, vitamin va minerallar bilan boy.", price: "8000", originalPrice: null, images: ["https://images.unsplash.com/photo-1582515073490-39981397c445"], isOrganic: true, isNew: true, isFeatured: false, stock: 50, rating: "4.5", totalReviews: 23, isActive: true, createdAt: new Date() },
    ];
    this.products = productData;

    // Seed blog posts
    const blogData = [
      { id: "blog1", title: "Organik qishloq xo'jaligining afzalliklari", content: "Organik qishloq xo'jaligi tabiatni saqlash va sog'liq uchun eng yaxshi yondashuvdir...", excerpt: "Organik qishloq xo'jaligining muhim afzalliklari haqida", category: "Qishloq xo'jaligi", image: "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad", isAiGenerated: false, isPublished: true, createdAt: new Date() },
    ];
    this.blogPosts = blogData;
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.find(user => user.id === id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return this.users.find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return this.users.find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      id: this.generateId(),
      username: insertUser.username,
      email: insertUser.email,
      password: insertUser.password,
      fullName: insertUser.fullName,
      phone: insertUser.phone || null,
      avatar: insertUser.avatar || null,
      role: insertUser.role || "customer",
      isActive: insertUser.isActive !== undefined ? insertUser.isActive : true,
      createdAt: new Date(),
    };
    this.users.push(user);
    return user;
  }

  // Sellers
  async getSeller(id: string): Promise<(Seller & { user: User }) | undefined> {
    const seller = this.sellers.find(s => s.id === id);
    if (!seller) return undefined;
    
    const user = this.users.find(u => u.id === seller.userId);
    if (!user) return undefined;
    
    return { ...seller, user };
  }

  async getSellerByUserId(userId: string): Promise<Seller | undefined> {
    return this.sellers.find(seller => seller.userId === userId);
  }

  async createSeller(insertSeller: InsertSeller): Promise<Seller> {
    const seller: Seller = {
      id: this.generateId(),
      userId: insertSeller.userId,
      businessName: insertSeller.businessName,
      description: insertSeller.description || null,
      specialization: insertSeller.specialization,
      experience: insertSeller.experience || 0,
      rating: insertSeller.rating || "0.00",
      totalReviews: insertSeller.totalReviews || 0,
      isVerified: insertSeller.isVerified !== undefined ? insertSeller.isVerified : false,
      createdAt: new Date(),
    };
    this.sellers.push(seller);
    return seller;
  }

  async getFeaturedSellers(): Promise<(Seller & { user: User })[]> {
    const verifiedSellers = this.sellers
      .filter(seller => seller.isVerified)
      .sort((a, b) => parseFloat(b.rating || "0") - parseFloat(a.rating || "0"))
      .slice(0, 6);

    return verifiedSellers.map(seller => {
      const user = this.users.find(u => u.id === seller.userId)!;
      return { ...seller, user };
    });
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return this.categories.filter(category => category.isActive);
  }

  async getCategory(id: string): Promise<Category | undefined> {
    return this.categories.find(category => category.id === id);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const category: Category = {
      id: this.generateId(),
      name: insertCategory.name,
      description: insertCategory.description || null,
      icon: insertCategory.icon,
      color: insertCategory.color,
      isActive: insertCategory.isActive !== undefined ? insertCategory.isActive : true,
    };
    this.categories.push(category);
    return category;
  }

  // Products
  async getProducts(filters: { categoryId?: string; sellerId?: string; search?: string; limit?: number } = {}): Promise<(Product & { seller: Seller & { user: User }; category: Category })[]> {
    let filteredProducts = this.products.filter(product => product.isActive);

    if (filters.categoryId) {
      filteredProducts = filteredProducts.filter(product => product.categoryId === filters.categoryId);
    }

    if (filters.sellerId) {
      filteredProducts = filteredProducts.filter(product => product.sellerId === filters.sellerId);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredProducts = filteredProducts.filter(product => 
        product.name.toLowerCase().includes(searchLower)
      );
    }

    if (filters.limit) {
      filteredProducts = filteredProducts.slice(0, filters.limit);
    }

    return filteredProducts.map(product => {
      const seller = this.sellers.find(s => s.id === product.sellerId)!;
      const user = this.users.find(u => u.id === seller.userId)!;
      const category = this.categories.find(c => c.id === product.categoryId)!;
      
      return {
        ...product,
        seller: { ...seller, user },
        category,
      };
    });
  }

  async getProduct(id: string): Promise<(Product & { seller: Seller & { user: User }; category: Category; reviews: (Review & { user: User })[] }) | undefined> {
    const product = this.products.find(p => p.id === id);
    if (!product) return undefined;

    const seller = this.sellers.find(s => s.id === product.sellerId)!;
    const user = this.users.find(u => u.id === seller.userId)!;
    const category = this.categories.find(c => c.id === product.categoryId)!;
    const productReviews = this.reviews.filter(r => r.productId === id);

    const reviewsWithUser = productReviews.map(review => {
      const reviewUser = this.users.find(u => u.id === review.userId)!;
      return { ...review, user: reviewUser };
    });

    return {
      ...product,
      seller: { ...seller, user },
      category,
      reviews: reviewsWithUser,
    };
  }

  async getFeaturedProducts(): Promise<(Product & { seller: Seller & { user: User }; category: Category })[]> {
    const featuredProducts = this.products
      .filter(product => product.isActive && product.isFeatured)
      .sort((a, b) => parseFloat(b.rating || "0") - parseFloat(a.rating || "0"))
      .slice(0, 8);

    return featuredProducts.map(product => {
      const seller = this.sellers.find(s => s.id === product.sellerId)!;
      const user = this.users.find(u => u.id === seller.userId)!;
      const category = this.categories.find(c => c.id === product.categoryId)!;
      
      return {
        ...product,
        seller: { ...seller, user },
        category,
      };
    });
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const product: Product = {
      id: this.generateId(),
      sellerId: insertProduct.sellerId,
      categoryId: insertProduct.categoryId,
      name: insertProduct.name,
      description: insertProduct.description || null,
      aiDescription: insertProduct.aiDescription || null,
      price: insertProduct.price,
      originalPrice: insertProduct.originalPrice || null,
      images: insertProduct.images || [],
      isOrganic: insertProduct.isOrganic !== undefined ? insertProduct.isOrganic : false,
      isNew: insertProduct.isNew !== undefined ? insertProduct.isNew : false,
      isFeatured: insertProduct.isFeatured !== undefined ? insertProduct.isFeatured : false,
      stock: insertProduct.stock || 0,
      rating: insertProduct.rating || "0.00",
      totalReviews: insertProduct.totalReviews || 0,
      isActive: insertProduct.isActive !== undefined ? insertProduct.isActive : true,
      createdAt: new Date(),
    };
    this.products.push(product);
    return product;
  }

  async generateProductDescription(name: string, category: string): Promise<string> {
    // This would use OpenAI to generate description
    return `AI-generated description for ${name} in ${category} category`;
  }

  // Cart
  async getCartItems(userId: string): Promise<(CartItem & { product: Product & { seller: Seller & { user: User } } })[]> {
    const userCartItems = this.cartItems.filter(item => item.userId === userId);

    return userCartItems.map(cartItem => {
      const product = this.products.find(p => p.id === cartItem.productId)!;
      const seller = this.sellers.find(s => s.id === product.sellerId)!;
      const user = this.users.find(u => u.id === seller.userId)!;

      return {
        ...cartItem,
        product: {
          ...product,
          seller: { ...seller, user },
        },
      };
    });
  }

  async addToCart(insertCartItem: InsertCartItem): Promise<CartItem> {
    const cartItem: CartItem = {
      id: this.generateId(),
      userId: insertCartItem.userId,
      productId: insertCartItem.productId,
      quantity: insertCartItem.quantity || 1,
      createdAt: new Date(),
    };
    this.cartItems.push(cartItem);
    return cartItem;
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem> {
    const cartItem = this.cartItems.find(item => item.id === id);
    if (!cartItem) throw new Error("Cart item not found");
    
    cartItem.quantity = quantity;
    return cartItem;
  }

  async removeFromCart(id: string): Promise<void> {
    const index = this.cartItems.findIndex(item => item.id === id);
    if (index !== -1) {
      this.cartItems.splice(index, 1);
    }
  }

  async clearCart(userId: string): Promise<void> {
    this.cartItems = this.cartItems.filter(item => item.userId !== userId);
  }

  // Orders
  async getOrders(userId?: string): Promise<(Order & { items: (OrderItem & { product: Product })[] })[]> {
    const filteredOrders = userId 
      ? this.orders.filter(order => order.userId === userId)
      : this.orders;

    return filteredOrders.map(order => {
      const items = this.orderItems
        .filter(item => item.orderId === order.id)
        .map(item => {
          const product = this.products.find(p => p.id === item.productId)!;
          return { ...item, product };
        });

      return { ...order, items };
    });
  }

  async getOrder(id: string): Promise<(Order & { items: (OrderItem & { product: Product })[] }) | undefined> {
    const order = this.orders.find(o => o.id === id);
    if (!order) return undefined;

    const items = this.orderItems
      .filter(item => item.orderId === order.id)
      .map(item => {
        const product = this.products.find(p => p.id === item.productId)!;
        return { ...item, product };
      });

    return { ...order, items };
  }

  async createOrder(insertOrder: InsertOrder, items: InsertOrderItem[]): Promise<Order> {
    const order: Order = {
      id: this.generateId(),
      userId: insertOrder.userId,
      status: insertOrder.status || "pending",
      totalAmount: insertOrder.totalAmount,
      deliveryAddress: insertOrder.deliveryAddress,
      phone: insertOrder.phone,
      notes: insertOrder.notes || null,
      createdAt: new Date(),
    };
    this.orders.push(order);
    
    const orderItemsWithOrderId = items.map(item => ({
      id: this.generateId(),
      ...item,
      orderId: order.id,
    }));
    this.orderItems.push(...orderItemsWithOrderId);

    return order;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const order = this.orders.find(o => o.id === id);
    if (!order) throw new Error("Order not found");
    
    order.status = status;
    return order;
  }

  // Blog
  async getBlogPosts(limit = 10): Promise<BlogPost[]> {
    return this.blogPosts
      .filter(post => post.isPublished)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getBlogPost(id: string): Promise<BlogPost | undefined> {
    return this.blogPosts.find(post => post.id === id);
  }

  async createBlogPost(insertBlogPost: InsertBlogPost): Promise<BlogPost> {
    const blogPost: BlogPost = {
      id: this.generateId(),
      title: insertBlogPost.title,
      content: insertBlogPost.content,
      excerpt: insertBlogPost.excerpt,
      category: insertBlogPost.category,
      image: insertBlogPost.image,
      isAiGenerated: insertBlogPost.isAiGenerated !== undefined ? insertBlogPost.isAiGenerated : false,
      isPublished: insertBlogPost.isPublished !== undefined ? insertBlogPost.isPublished : false,
      createdAt: new Date(),
    };
    this.blogPosts.push(blogPost);
    return blogPost;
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
    const review: Review = {
      id: this.generateId(),
      userId: insertReview.userId,
      productId: insertReview.productId,
      rating: insertReview.rating,
      comment: insertReview.comment || null,
      createdAt: new Date(),
    };
    this.reviews.push(review);
    
    // Update product rating
    const productReviews = this.reviews.filter(r => r.productId === insertReview.productId);
    const avgRating = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
    
    const product = this.products.find(p => p.id === insertReview.productId);
    if (product) {
      product.rating = avgRating.toFixed(2);
      product.totalReviews = productReviews.length;
    }

    return review;
  }

  // Authentication methods
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const session: Session = {
      id: this.generateId(),
      userId: insertSession.userId,
      token: insertSession.token,
      expiresAt: insertSession.expiresAt,
      createdAt: new Date(),
    };
    this.sessions.push(session);
    return session;
  }

  async getSessionByToken(token: string): Promise<Session & { user: User } | undefined> {
    const session = this.sessions.find(s => s.token === token && s.expiresAt > new Date());
    if (!session) return undefined;
    
    const user = this.users.find(u => u.id === session.userId);
    if (!user) return undefined;
    
    return { ...session, user };
  }

  async deleteSession(token: string): Promise<void> {
    const index = this.sessions.findIndex(s => s.token === token);
    if (index !== -1) {
      this.sessions.splice(index, 1);
    }
  }

  async deleteUserSessions(userId: string): Promise<void> {
    this.sessions = this.sessions.filter(s => s.userId !== userId);
  }

  // Payment methods
  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const payment: Payment = {
      id: this.generateId(),
      orderId: insertPayment.orderId,
      userId: insertPayment.userId,
      amount: insertPayment.amount,
      currency: insertPayment.currency || "UZS",
      provider: insertPayment.provider,
      providerTransactionId: insertPayment.providerTransactionId || null,
      status: insertPayment.status || "pending",
      metadata: insertPayment.metadata || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.payments.push(payment);
    return payment;
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.find(p => p.id === id);
  }

  async getPaymentsByOrder(orderId: string): Promise<Payment[]> {
    return this.payments.filter(p => p.orderId === orderId);
  }

  async updatePaymentStatus(id: string, status: string, providerTransactionId?: string): Promise<Payment> {
    const payment = this.payments.find(p => p.id === id);
    if (!payment) throw new Error("Payment not found");
    
    payment.status = status;
    payment.updatedAt = new Date();
    if (providerTransactionId) {
      payment.providerTransactionId = providerTransactionId;
    }
    return payment;
  }

  // Chat methods
  async getChatMessages(limit = 50): Promise<(ChatMessage & { user?: User })[]> {
    const messages = this.chatMessages
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .slice(-limit);

    return messages.map(msg => {
      const user = msg.userId ? this.users.find(u => u.id === msg.userId) : undefined;
      return { ...msg, user };
    });
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const message: ChatMessage = {
      id: this.generateId(),
      userId: insertMessage.userId || null,
      message: insertMessage.message,
      isBot: insertMessage.isBot !== undefined ? insertMessage.isBot : false,
      metadata: insertMessage.metadata || null,
      createdAt: new Date(),
    };
    this.chatMessages.push(message);
    return message;
  }

  async createBotMessage(message: string, metadata?: any): Promise<ChatMessage> {
    return this.createChatMessage({
      userId: null,
      message,
      isBot: true,
      metadata,
    });
  }

  // File upload methods
  async createFileUpload(insertUpload: InsertFileUpload): Promise<FileUpload> {
    const upload: FileUpload = {
      id: this.generateId(),
      userId: insertUpload.userId || null,
      filename: insertUpload.filename,
      originalName: insertUpload.originalName,
      mimeType: insertUpload.mimeType,
      size: insertUpload.size,
      url: insertUpload.url,
      entityType: insertUpload.entityType || null,
      entityId: insertUpload.entityId || null,
      createdAt: new Date(),
    };
    this.fileUploads.push(upload);
    return upload;
  }

  async getFileUpload(id: string): Promise<FileUpload | undefined> {
    return this.fileUploads.find(f => f.id === id);
  }

  async deleteFileUpload(id: string): Promise<void> {
    const index = this.fileUploads.findIndex(f => f.id === id);
    if (index !== -1) {
      this.fileUploads.splice(index, 1);
    }
  }

  // Admin methods
  async createAdminLog(insertLog: InsertAdminLog): Promise<AdminLog> {
    const log: AdminLog = {
      id: this.generateId(),
      adminId: insertLog.adminId,
      action: insertLog.action,
      entityType: insertLog.entityType || null,
      entityId: insertLog.entityId || null,
      details: insertLog.details || null,
      ipAddress: insertLog.ipAddress || null,
      createdAt: new Date(),
    };
    this.adminLogs.push(log);
    return log;
  }

  async getAdminLogs(limit = 100): Promise<(AdminLog & { admin: User })[]> {
    const logs = this.adminLogs
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);

    return logs.map(log => {
      const admin = this.users.find(u => u.id === log.adminId)!;
      return { ...log, admin };
    });
  }

  async getStats(): Promise<{
    totalUsers: number;
    totalSellers: number;
    totalProducts: number;
    totalOrders: number;
    totalRevenue: string;
  }> {
    const totalRevenue = this.orders.reduce((sum, order) => sum + parseFloat(order.totalAmount), 0);
    
    return {
      totalUsers: this.users.filter(u => u.role === "customer").length,
      totalSellers: this.sellers.length,
      totalProducts: this.products.filter(p => p.isActive).length,
      totalOrders: this.orders.length,
      totalRevenue: totalRevenue.toFixed(2),
    };
  }
}

export class DatabaseStorage implements IStorage {
  // This would implement database operations using Drizzle ORM
  // For now, we'll delegate to MemoryStorage in development
  private memoryStorage = new MemoryStorage();

  // Delegate all methods to memory storage for now
  async getUser(id: string): Promise<User | undefined> {
    return this.memoryStorage.getUser(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return this.memoryStorage.getUserByUsername(username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return this.memoryStorage.getUserByEmail(email);
  }

  async createUser(user: InsertUser): Promise<User> {
    return this.memoryStorage.createUser(user);
  }

  async getSeller(id: string): Promise<(Seller & { user: User }) | undefined> {
    return this.memoryStorage.getSeller(id);
  }

  async getSellerByUserId(userId: string): Promise<Seller | undefined> {
    return this.memoryStorage.getSellerByUserId(userId);
  }

  async createSeller(seller: InsertSeller): Promise<Seller> {
    return this.memoryStorage.createSeller(seller);
  }

  async getFeaturedSellers(): Promise<(Seller & { user: User })[]> {
    return this.memoryStorage.getFeaturedSellers();
  }

  async getCategories(): Promise<Category[]> {
    return this.memoryStorage.getCategories();
  }

  async getCategory(id: string): Promise<Category | undefined> {
    return this.memoryStorage.getCategory(id);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    return this.memoryStorage.createCategory(category);
  }

  async getProducts(filters?: { categoryId?: string; sellerId?: string; search?: string; limit?: number }): Promise<(Product & { seller: Seller & { user: User }; category: Category })[]> {
    return this.memoryStorage.getProducts(filters);
  }

  async getProduct(id: string): Promise<(Product & { seller: Seller & { user: User }; category: Category; reviews: (Review & { user: User })[] }) | undefined> {
    return this.memoryStorage.getProduct(id);
  }

  async getFeaturedProducts(): Promise<(Product & { seller: Seller & { user: User }; category: Category })[]> {
    return this.memoryStorage.getFeaturedProducts();
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    return this.memoryStorage.createProduct(product);
  }

  async generateProductDescription(name: string, category: string): Promise<string> {
    return this.memoryStorage.generateProductDescription(name, category);
  }

  async getCartItems(userId: string): Promise<(CartItem & { product: Product & { seller: Seller & { user: User } } })[]> {
    return this.memoryStorage.getCartItems(userId);
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    return this.memoryStorage.addToCart(item);
  }

  async updateCartItem(id: string, quantity: number): Promise<CartItem> {
    return this.memoryStorage.updateCartItem(id, quantity);
  }

  async removeFromCart(id: string): Promise<void> {
    return this.memoryStorage.removeFromCart(id);
  }

  async clearCart(userId: string): Promise<void> {
    return this.memoryStorage.clearCart(userId);
  }

  async getOrders(userId?: string): Promise<(Order & { items: (OrderItem & { product: Product })[] })[]> {
    return this.memoryStorage.getOrders(userId);
  }

  async getOrder(id: string): Promise<(Order & { items: (OrderItem & { product: Product })[] }) | undefined> {
    return this.memoryStorage.getOrder(id);
  }

  async createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order> {
    return this.memoryStorage.createOrder(order, items);
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    return this.memoryStorage.updateOrderStatus(id, status);
  }

  async getBlogPosts(limit?: number): Promise<BlogPost[]> {
    return this.memoryStorage.getBlogPosts(limit);
  }

  async getBlogPost(id: string): Promise<BlogPost | undefined> {
    return this.memoryStorage.getBlogPost(id);
  }

  async createBlogPost(post: InsertBlogPost): Promise<BlogPost> {
    return this.memoryStorage.createBlogPost(post);
  }

  async generateBlogPost(topic: string, category: string): Promise<{ title: string; content: string; excerpt: string }> {
    return this.memoryStorage.generateBlogPost(topic, category);
  }

  async createReview(review: InsertReview): Promise<Review> {
    return this.memoryStorage.createReview(review);
  }

  async hashPassword(password: string): Promise<string> {
    return this.memoryStorage.hashPassword(password);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return this.memoryStorage.verifyPassword(password, hash);
  }

  async createSession(session: InsertSession): Promise<Session> {
    return this.memoryStorage.createSession(session);
  }

  async getSessionByToken(token: string): Promise<Session & { user: User } | undefined> {
    return this.memoryStorage.getSessionByToken(token);
  }

  async deleteSession(token: string): Promise<void> {
    return this.memoryStorage.deleteSession(token);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    return this.memoryStorage.deleteUserSessions(userId);
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    return this.memoryStorage.createPayment(payment);
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.memoryStorage.getPayment(id);
  }

  async getPaymentsByOrder(orderId: string): Promise<Payment[]> {
    return this.memoryStorage.getPaymentsByOrder(orderId);
  }

  async updatePaymentStatus(id: string, status: string, providerTransactionId?: string): Promise<Payment> {
    return this.memoryStorage.updatePaymentStatus(id, status, providerTransactionId);
  }

  async getChatMessages(limit?: number): Promise<(ChatMessage & { user?: User })[]> {
    return this.memoryStorage.getChatMessages(limit);
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    return this.memoryStorage.createChatMessage(message);
  }

  async createBotMessage(message: string, metadata?: any): Promise<ChatMessage> {
    return this.memoryStorage.createBotMessage(message, metadata);
  }

  async createFileUpload(upload: InsertFileUpload): Promise<FileUpload> {
    return this.memoryStorage.createFileUpload(upload);
  }

  async getFileUpload(id: string): Promise<FileUpload | undefined> {
    return this.memoryStorage.getFileUpload(id);
  }

  async deleteFileUpload(id: string): Promise<void> {
    return this.memoryStorage.deleteFileUpload(id);
  }

  async createAdminLog(log: InsertAdminLog): Promise<AdminLog> {
    return this.memoryStorage.createAdminLog(log);
  }

  async getAdminLogs(limit?: number): Promise<(AdminLog & { admin: User })[]> {
    return this.memoryStorage.getAdminLogs(limit);
  }

  async getStats(): Promise<{
    totalUsers: number;
    totalSellers: number;
    totalProducts: number;
    totalOrders: number;
    totalRevenue: string;
  }> {
    return this.memoryStorage.getStats();
  }
}

// Use MemoryStorage for development, DatabaseStorage for production
export const storage = process.env.DATABASE_URL ? new DatabaseStorage() : new MemoryStorage();