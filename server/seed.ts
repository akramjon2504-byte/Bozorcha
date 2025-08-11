import { db } from "./db";
import { 
  users, sellers, categories, products, blogPosts,
  type InsertUser, type InsertSeller, type InsertCategory, 
  type InsertProduct, type InsertBlogPost 
} from "@shared/schema";

async function seedDatabase() {
  console.log("Ma'lumotlar bazasini to'ldirish boshlandi...");

  try {
    // Kategoriyalar qo'shish
    const categoriesData: InsertCategory[] = [
      {
        name: "Mevalar",
        description: "Yangi va quruq mevalar",
        icon: "🍎",
        color: "#f87171",
        isActive: true,
      },
      {
        name: "Sabzavotlar", 
        description: "Organik sabzavotlar",
        icon: "🥕",
        color: "#34d399",
        isActive: true,
      },
      {
        name: "Non va g'alla",
        description: "An'anaviy non va g'alla mahsulotlari",
        icon: "🍞",
        color: "#fbbf24",
        isActive: true,
      },
      {
        name: "Sut mahsulotlari",
        description: "Yangi sut va sut mahsulotlari", 
        icon: "🧀",
        color: "#60a5fa",
        isActive: true,
      },
      {
        name: "Go'sht",
        description: "Halol go'sht mahsulotlari",
        icon: "🥩",
        color: "#f472b6",
        isActive: true,
      },
      {
        name: "Hunarmandchilik",
        description: "An'anaviy hunarmandchilik",
        icon: "🏺",
        color: "#a78bfa",
        isActive: true,
      }
    ];

    const insertedCategories = await db.insert(categories).values(categoriesData).returning();
    console.log(`${insertedCategories.length} ta kategoriya qo'shildi`);

    // Foydalanuvchilar qo'shish
    const usersData: InsertUser[] = [
      {
        username: "alijon_fermer",
        email: "alijon@example.uz",
        password: "password123",
        fullName: "Alijon Karimov",
        role: "seller",
      },
      {
        username: "opa_nodirabegim",
        email: "nodira@example.uz", 
        password: "password123",
        fullName: "Nodira Umarova",
        role: "seller",
      },
      {
        username: "oybek_usta",
        email: "oybek@example.uz",
        password: "password123",
        fullName: "Oybek Toshmatov",
        role: "seller", 
      },
      {
        username: "malika_xonim",
        email: "malika@example.uz",
        password: "password123", 
        fullName: "Malika Abdullayeva",
        role: "seller",
      }
    ];

    const insertedUsers = await db.insert(users).values(usersData).returning();
    console.log(`${insertedUsers.length} ta foydalanuvchi qo'shildi`);

    // Sotuvchilar qo'shish
    const sellersData: InsertSeller[] = [
      {
        userId: insertedUsers[0].id,
        businessName: "Alijon fermer xo'jaligi",
        description: "Samarqand viloyatida organik mevalar yetishtiruvchi fermer xo'jalik. 15 yillik tajriba bilan eng sifatli mahsulotlarni taklif etamiz.",
        specialization: "Organik mevalar",
        experience: 15,
        rating: "4.8",
        totalReviews: 127,
        isVerified: true,
      },
      {
        userId: insertedUsers[1].id,
        businessName: "Nodirabegim oshxonasi",
        description: "An'anaviy o'zbek taomlarini tayyorlayman. Buxoro oshi, manti, somsa va boshqa milliy taomlar.",
        specialization: "Milliy taomlar",
        experience: 20, 
        rating: "4.9",
        totalReviews: 89,
        isVerified: true,
      },
      {
        userId: insertedUsers[2].id,
        businessName: "Oybek kulolchilik ustaxonasi",
        description: "Rishton an'analarida chinni va lagan ishlab chiqaruvchi ustaxona. Har bir mahsulot qo'lda yasalgan.",
        specialization: "Chinni va kulolchilik",
        experience: 12,
        rating: "4.7",
        totalReviews: 45,
        isVerified: true,
      },
      {
        userId: insertedUsers[3].id,
        businessName: "Malika organik bog'i", 
        description: "Toshkent yaqinida organik sabzavotlar etishtiruvchi kichik fermer xo'jalik.",
        specialization: "Organik sabzavotlar",
        experience: 8,
        rating: "4.6",
        totalReviews: 67,
        isVerified: true,
      }
    ];

    const insertedSellers = await db.insert(sellers).values(sellersData).returning();
    console.log(`${insertedSellers.length} ta sotuvchi qo'shildi`);

    // Mahsulotlar qo'shish
    const productsData: InsertProduct[] = [
      {
        sellerId: insertedSellers[0].id,
        categoryId: insertedCategories[0].id, // Mevalar
        name: "Samarqand olmalari",
        description: "Tog' havo-iqlimida o'stirilgan shirin va mazali olmalar. Pestitsidlarsiz yetishtilgan.",
        price: "25000",
        originalPrice: "30000",
        images: ["https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6"],
        stock: 50,
        unit: "kg",
        isActive: true,
        isNew: true,
        isOrganic: true,
        isFeatured: true,
        rating: "4.8",
        totalReviews: 23,
        aiDescription: "Samarqand viloyatining tog'li hududlarida o'stirilgan bu olmalar o'zining noyob ta'mi va foydali xususiyatlari bilan ajralib turadi. Har bir olma tabiiy usulda etishtirilib, kimyoviy o'g'itlar ishlatilmagan."
      },
      {
        sellerId: insertedSellers[3].id,
        categoryId: insertedCategories[1].id, // Sabzavotlar  
        name: "Organik pomidor",
        description: "Uyg'orlashgan issiqxonada o'stirilgan organik pomidorlar.",
        price: "18000",
        images: ["https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e"],
        stock: 30,
        unit: "kg",
        isActive: true,
        isNew: false,
        isOrganic: true, 
        isFeatured: true,
        rating: "4.7",
        totalReviews: 15,
        aiDescription: "Toshkent yaqinidagi zamonaviy issiqxonalarda o'stirilgan bu pomidorlar to'liq organik usulda etishtirilib, har qanday kimyoviy qo'shimchalarsiz yetishtilgan. Yangi va mazali."
      },
      {
        sellerId: insertedSellers[1].id,
        categoryId: insertedCategories[2].id, // Non va g'alla
        name: "Buxoro noni",
        description: "An'anaviy tandirda pishirilgan Buxoro noni.",
        price: "8000", 
        images: ["https://images.unsplash.com/photo-1509440159596-0249088772ff"],
        stock: 20,
        unit: "dona",
        isActive: true,
        isNew: false,
        isOrganic: false,
        isFeatured: true,
        rating: "4.9",
        totalReviews: 42,
        aiDescription: "Buxoro shahrining an'anaviy retsepti bo'yicha tayyorlangan bu non maxsus tandirda pishirib, o'ziga xos ta'm va hid beradi. Har kuni yangi tayyorlanadi."
      },
      {
        sellerId: insertedSellers[2].id,
        categoryId: insertedCategories[5].id, // Hunarmandchilik
        name: "Rishton laganlar",
        description: "An'anaviy Rishton uslubida ishlangan rangli laganlar.",
        price: "120000",
        originalPrice: "150000",
        images: ["https://images.unsplash.com/photo-1578662996442-48f60103fc96"],
        stock: 10,
        unit: "dona",
        isActive: true,
        isNew: true,
        isOrganic: false,
        isFeatured: true, 
        rating: "4.8",
        totalReviews: 8,
        aiDescription: "Rishton shahrining nufuzli ustalari tomonidan an'anaviy texnologiya yordamida yasalgan bu laganlar nafaqat amaliy, balki bezak sifatida ham xizmat qiladi. Har biri noyob san'at asari."
      },
      {
        sellerId: insertedSellers[0].id,
        categoryId: insertedCategories[0].id, // Mevalar
        name: "Farg'ona uzumlari",  
        description: "Farg'ona vodiysidan kelgan shirin uzumlar.",
        price: "35000",
        images: ["https://images.unsplash.com/photo-1537640538966-79f369143f8f"],
        stock: 25,
        unit: "kg", 
        isActive: true,
        isNew: false,
        isOrganic: true,
        isFeatured: false,
        rating: "4.6",
        totalReviews: 12,
        aiDescription: "Farg'ona vodiysining quyosh nuri bilan to'lib-toshgan uzum bog'laridan terilgan bu uzumlar o'zining shirinligi va mazasi bilan mashhur. Tabiiy usulda etishtirilib, hech qanday kimyoviy moddalar qo'shilmagan."
      }
    ];

    const insertedProducts = await db.insert(products).values(productsData).returning();
    console.log(`${insertedProducts.length} ta mahsulot qo'shildi`);

    // Blog maqolalari qo'shish
    const blogPostsData: InsertBlogPost[] = [
      {
        title: "Organik qishloq xo'jalik mahsulotlarining foydasi",
        content: `Organik qishloq xo'jalik mahsulotlari kundan-kunga mashhurroq bo'lib bormoqda. Bu mahsulotlarning asosiy afzalliklari:

## Sog'liq uchun foydasi
Organik mahsulotlar kimyoviy pestitsidlar va o'g'itlardan foydalanmasdan etishtiladi. Bu esa ular inson salomatligiga ko'proq foyda keltiradi.

## Tabiiy ta'm
Organik usulda etishtilgan meva va sabzavotlar o'zining tabiiy ta'mi bilan ajralib turadi.

## Atrof-muhitga ta'siri
Organik fermerlik atrof-muhitni saqlashga yordam beradi va tuproq sifatini yaxshilaydi.`,
        excerpt: "Organik qishloq xo'jalik mahsulotlarining sog'liq va atrof-muhit uchun foydali jihatlari haqida batafsil ma'lumot.",
        category: "Qishloq xo'jaligi",
        image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b",
        isPublished: true,
        isAiGenerated: true,
        tags: ["organik", "sog'liq", "qishloq xo'jalik"]
      },
      {
        title: "O'zbekistondagi an'anaviy hunarmandchilik",
        content: `O'zbekiston boy hunarmandchilik an'analariga ega. Asrlar davomida shakllangan bu san'at turlari:

## Kulolchilik
Rishton va Gijduvon shaharlarida rivojlangan kulolchilik san'ati dunyoga mashhur.

## To'qimachilik
Atlas va adras to'qish san'ati Marg'ilon shahrida eng yuqori darajaga erishgan.

## Zargarchilik
O'zbek zargarlari noyob zargarlik buyumlarini yaratishda mohir.`,
        excerpt: "O'zbekistondagi boy hunarmandchilik an'analari va zamonaviy rivojlanishi haqida.",
        category: "Hunarmandchilik",
        image: "https://images.unsplash.com/photo-1615529328331-f8917597711f",
        isPublished: true,
        isAiGenerated: true,
        tags: ["hunarmandchilik", "an'ana", "san'at"]
      },
      {
        title: "Milliy taomlar va ularning tayyorlanishi",
        content: `O'zbek milliy oshxonasi dunyoning eng boy va mazali oshxonalaridan biri hisoblanadi.

## Osh - milliy taom
Osh - o'zbek xalqining asosiy milliy taomi. Har bir viloyatda o'ziga xos retsepti bor.

## Manti va somsa
Bu taomlar ham o'zbek dasturxonining ajralmas qismi hisoblanadi.

## Non - hayot asosi
O'zbek noni nafaqat oziq-ovqat, balki muqaddas ramz hisoblanadi.`,
        excerpt: "O'zbek milliy taomlarining boy tarixi va zamonaviy tayyorlanish usullari.",
        category: "Oshpazlik",
        image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136",
        isPublished: true,
        isAiGenerated: true,
        tags: ["milliy taomlar", "oshpazlik", "madaniyat"]
      }
    ];

    const insertedBlogPosts = await db.insert(blogPosts).values(blogPostsData).returning();
    console.log(`${insertedBlogPosts.length} ta blog maqolasi qo'shildi`);

    console.log("Ma'lumotlar bazasi muvaffaqiyatli to'ldirildi!");
    
  } catch (error) {
    console.error("Ma'lumotlar bazasini to'ldirishda xatolik:", error);
  }
}

// Agar fayl to'g'ridan-to'g'ri ishga tushirilsa  
seedDatabase()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });

export { seedDatabase };