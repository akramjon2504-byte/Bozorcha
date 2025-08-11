// Gemini 1.5 Flash API integratsiyasi blog generatsiyasi uchun
// Node.js native fetch ishlatamiz

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

export async function generateBlogWithGemini(topic: string, category: string): Promise<{
  title: string;
  content: string;
  excerpt: string;
  image: string;
}> {
  try {
    const prompt = `O'zbek tilida professional blog maqola yozing:

Mavzu: ${topic}
Kategoriya: ${category}

Talablar:
- 600-800 so'zdan iborat bo'lishi kerak
- O'zbek madaniyati va an'analariga mos
- Amaliy maslahatlar bo'lishi
- SEO-ga optimallashtirilgan
- Qiziqarli va o'quvchi uchun foydali

JSON formatda javob bering:
{
  "title": "Qiziq va jozibali sarlavha",
  "content": "To'liq maqola matni o'zbek tilida",
  "excerpt": "1-2 jumlada qisqacha tavsif"
}`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API xatosi: ${response.status}`);
    }

    const data = await response.json() as any;
    const generatedText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    let result;
    try {
      result = JSON.parse(generatedText);
    } catch {
      // Agar JSON parse bo'lmasa, backup ma'lumotlar
      result = {
        title: `${topic} haqida`,
        content: `${topic} mavzusida foydali maqola. ${category} sohasida muhim ma'lumotlar.`,
        excerpt: `${topic} haqida qisqacha ma'lumot.`
      };
    }

    return {
      title: result.title || `${topic} haqida`,
      content: result.content || `${topic} mavzusida maqola matni.`,
      excerpt: result.excerpt || `${topic} haqida foydali ma'lumotlar.`,
      image: getCategoryImage(category),
    };
  } catch (error) {
    console.error("Gemini API xatosi:", error);
    return {
      title: `${topic} haqida`,
      content: `${topic} mavzusida qiziqarli maqola matni. ${category} sohasida foydali ma'lumotlar.`,
      excerpt: `${topic} haqida foydali ma'lumotlar.`,
      image: getCategoryImage(category),
    };
  }
}

export async function generateTelegramPost(product: string, price: string): Promise<string> {
  try {
    const prompt = `O'zbek tilida Telegram kanalida e'lon uchun qisqa post yozing:

Mahsulot: ${product}
Narx: ${price} so'm

Talablar:
- 2-3 qatordan iborat
- Jozibali va samimiy
- Emoji ishlatish
- Call-to-action bo'lishi
- O'zbek tilida`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.9,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 256,
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API xatosi: ${response.status}`);
    }

    const data = await response.json() as any;
    const generatedText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    return generatedText || `🛒 Yangi mahsulot: ${product}\n💰 Narx: ${price} so'm\n📞 Buyurtma uchun bog'laning!`;
  } catch (error) {
    console.error("Telegram post generatsiya xatosi:", error);
    return `🛒 Yangi mahsulot: ${product}\n💰 Narx: ${price} so'm\n📞 Buyurtma uchun bog'laning!`;
  }
}

function getCategoryImage(category: string): string {
  const categoryImages: Record<string, string> = {
    "Qishloq xo'jaligi": "https://images.unsplash.com/photo-1416879595882-3373a0480b5b",
    "Hunarmandchilik": "https://images.unsplash.com/photo-1615529328331-f8917597711f",
    "Oshpazlik": "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136",
    "Tabiiy mahsulotlar": "https://images.unsplash.com/photo-1542838132-92c53300491e",
    "Biznes": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
    "Texnologiya": "https://images.unsplash.com/photo-1518709268805-4e9042af2176",
    default: "https://images.unsplash.com/photo-1555529669-2269763671c0",
  };

  return categoryImages[category] || categoryImages.default;
}