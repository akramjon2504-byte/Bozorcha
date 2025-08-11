import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function generateProductDescription(name: string, category: string, details?: string): Promise<string> {
  try {
    const prompt = `O'zbek tilidagi mahsulot tavsifi yozing:
Mahsulot nomi: ${name}
Kategoriyasi: ${category}
${details ? `Qo'shimcha ma'lumotlar: ${details}` : ''}

Tavsif quyidagi talablarga javob berishi kerak:
- 2-3 jumla bo'lishi kerak
- Mahsulotning afzalliklarini ta'kidlash
- Mahalliy ishlab chiqaruvchilarning sifatini ko'rsatish
- O'zbek tilida yozilgan bo'lishi kerak
- Mijozlarni jalb qiluvchi bo'lishi kerak`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Siz mahalliy mahsulotlar uchun o'zbek tilida professional tavsiflar yozuvchi ekspertsiz.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 200,
      temperature: 0.7,
    });

    return response.choices[0].message.content || `${name} - sifatli mahalliy mahsulot.`;
  } catch (error) {
    console.error("Error generating product description:", error);
    return `${name} - sifatli mahalliy mahsulot kategoriyasida.`;
  }
}

export async function generateBlogPost(topic: string, category: string): Promise<{
  title: string;
  content: string;
  excerpt: string;
  image: string;
}> {
  try {
    const prompt = `O'zbek tilida blog maqola yarating:
Mavzu: ${topic}
Kategoriya: ${category}

Maqola quyidagi tuzilmada bo'lishi kerak:
- Qiziqarli sarlavha
- 500-800 so'zdan iborat mazmun
- 1-2 jumladan iborat qisqacha tavsif
- Amaliy maslahatlar
- O'zbek madaniyati va an'analariga mos
- SEO-ga optimallashtirilgan

JSON formatda javob bering:
{
  "title": "Sarlavha",
  "content": "To'liq mazmun",
  "excerpt": "Qisqacha tavsif"
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Siz o'zbek tilida mahalliy biznes va madaniyat haqida blog maqolalar yozuvchi professional muharrirsiz.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
      temperature: 0.8,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      title: result.title || `${topic} haqida`,
      content: result.content || `${topic} mavzusida maqola matni.`,
      excerpt: result.excerpt || `${topic} haqida foydali ma'lumotlar.`,
      image: getImageForCategory(category),
    };
  } catch (error) {
    console.error("Error generating blog post:", error);
    return {
      title: `${topic} haqida`,
      content: `${topic} mavzusida qiziqarli maqola matni.`,
      excerpt: `${topic} haqida foydali ma'lumotlar.`,
      image: getImageForCategory(category),
    };
  }
}

export async function generateChatbotResponse(message: string, context?: string): Promise<string> {
  try {
    const systemPrompt = `Siz Bozorcha platformasining AI yordamchisisiz. O'zbek tilida javob bering.
Platformamizda mahalliy fermerlar, hunarmandlar va oshpazlarning mahsulotlari sotiladi.

Quyidagi mavzularda yordam bera olasiz:
- Mahsulotlar haqida ma'lumot berish
- Buyurtma berish jarayoni
- Yetkazib berish va to'lov usullari
- Sotuvchilar haqida ma'lumot
- Platform funksiyalari

Do'stona va professional tarzda javob bering.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        ...(context ? [{ role: "assistant" as const, content: context }] : []),
        {
          role: "user",
          content: message,
        },
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    return response.choices[0].message.content || "Kechirasiz, hozir javob bera olmayapman. Keyinroq urinib ko'ring.";
  } catch (error) {
    console.error("Error generating chatbot response:", error);
    return "Kechirasiz, xatolik yuz berdi. Qo'llab-quvvatlash xizmati bilan bog'laning.";
  }
}

function getImageForCategory(category: string): string {
  const categoryImages: Record<string, string> = {
    "Qishloq xo'jaligi": "https://images.unsplash.com/photo-1416879595882-3373a0480b5b",
    "Hunarmandchilik": "https://images.unsplash.com/photo-1615529328331-f8917597711f",
    "Oshpazlik": "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136",
    "Tabiiy mahsulotlar": "https://images.unsplash.com/photo-1542838132-92c53300491e",
    default: "https://images.unsplash.com/photo-1555529669-2269763671c0",
  };

  return categoryImages[category] || categoryImages.default;
}
