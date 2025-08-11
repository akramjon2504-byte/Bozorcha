import { db } from "./db";
import { users, sellers, categories, products, blogPosts } from "@shared/schema";
import { sql } from "drizzle-orm";

// O'zbek tillari uchun namuna ma'lumotlar
export async function seedDatabase() {
  try {
    console.log("Ma'lumotlar bazasini to'ldirish boshlandi...");

    // Kategoriyalar qo'shish
    const categoriesData = [
      {
        name: "Qishloq xo'jaligi",
        description: "Yangi va mazali qishloq xo'jaligi mahsulotlari",
        icon: "🌾",
        color: "#10B981"
      },
      {
        name: "Hunarmandchilik",
        description: "An'anaviy hunarmandchilik mahsulotlari",
        icon: "🎨", 
        color: "#8B5CF6"
      },
      {
        name: "Oshpazlik",
        description: "Milliy taomlar va shirinliklar",
        icon: "🍽️",
        color: "#F59E0B"
      },
      {
        name: "Tabiiy mahsulotlar",
        description: "Tabiiy va organik mahsulotlar",
        icon: "🌿",
        color: "#059669"
      }
    ];

    const insertedCategories = await db.insert(categories).values(categoriesData).returning();
    console.log("Kategoriyalar qo'shildi:", insertedCategories.length);

    // Test foydalanuvchi va sotuvchi
    const testUser = await db.insert(users).values({
      username: "test_sotuvchi",
      email: "test@bozorcha.uz",
      password: "hashed_password",
      fullName: "Test Sotuvchi",
      phone: "+998901234567",
      role: "seller"
    }).returning();

    const testSeller = await db.insert(sellers).values({
      userId: testUser[0].id,
      businessName: "Samarqand Hunarmandlari",
      description: "An'anaviy o'zbek hunarmandchilik mahsulotlari ishlab chiqaruvchisi",
      specialization: "Keramika va to'qimachilik",
      experience: 15,
      rating: "4.8",
      totalReviews: 127,
      isVerified: true
    }).returning();

    // Test mahsulotlar
    const productsData = [
      {
        sellerId: testSeller[0].id,
        categoryId: insertedCategories[1].id, // Hunarmandchilik
        name: "An'anaviy paxta qo'lqop",
        description: "100% tabiiy paxta materialidan tayyorlangan an'anaviy o'zbek qo'lqopi",
        price: "45000",
        originalPrice: "60000",
        images: [
          "https://images.unsplash.com/photo-1544441893-675973e31985",
          "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa"
        ],
        isOrganic: true,
        isNew: true,
        isFeatured: true,
        stock: 25,
        rating: "4.9",
        totalReviews: 23
      },
      {
        sellerId: testSeller[0].id,
        categoryId: insertedCategories[0].id, // Qishloq xo'jaligi
        name: "Yangi terilgan olma",
        description: "Toshkent viloyatidan yangi terilgan shirin olma",
        price: "12000",
        images: [
          "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6"
        ],
        isOrganic: true,
        isFeatured: true,
        stock: 100,
        rating: "4.7",
        totalReviews: 45
      }
    ];

    const insertedProducts = await db.insert(products).values(productsData).returning();
    console.log("Mahsulotlar qo'shildi:", insertedProducts.length);

    // Blog maqolalari
    const blogData = [
      {
        title: "O'zbek hunarmandchiligini rivojlantirish yo'llari",
        content: "O'zbekiston boy madaniy merosga ega bo'lib, hunarmandchilik sohasida ko'p asrlik tajribaga ega. Bugungi kunda raqamli texnologiyalar orqali an'anaviy hunarmandchilikni rivojlantirish yangi imkoniyatlar yaratmoqda...",
        excerpt: "Raqamli platformalar orqali o'zbek hunarmandchiligini dunyoga tanitish usullari",
        category: "Biznes",
        image: "https://images.unsplash.com/photo-1615529328331-f8917597711f",
        isAiGenerated: false,
        isPublished: true
      },
      {
        title: "Qishloq xo'jaligi mahsulotlarini onlayn sotish",
        content: "Fermerlarga o'z mahsulotlarini to'g'ridan-to'g'ri iste'molchilarga yetkazib berish uchun e-commerce platformalardan foydalanish ko'rsatmalari...",
        excerpt: "Fermerlar uchun onlayn savdo qilish bo'yicha amaliy maslahatlar",
        category: "Qishloq xo'jaligi", 
        image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b",
        isAiGenerated: false,
        isPublished: true
      }
    ];

    const insertedBlogs = await db.insert(blogPosts).values(blogData).returning();
    console.log("Blog maqolalari qo'shildi:", insertedBlogs.length);

    console.log("Ma'lumotlar bazasi muvaffaqiyatli to'ldirildi!");
    
  } catch (error) {
    console.error("Seed process xatosi:", error);
    throw error;
  }
}

// Agar bu fayl to'g'ridan-to'g'ri ishga tushirilsa
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

if (process.argv[1] === __filename) {
  seedDatabase()
    .then(() => {
      console.log("Seed jarayoni yakunlandi");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Seed jarayonida xato:", error);
      process.exit(1);
    });
}