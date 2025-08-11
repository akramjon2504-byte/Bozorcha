import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Shield, Truck, Handshake, Headphones } from "lucide-react";
import { Link } from "wouter";
import ProductCard from "@/components/product/product-card";
import CategoryCard from "@/components/product/category-card";
import SellerCard from "@/components/seller/seller-card";
import BlogCard from "@/components/blog/blog-card";
import MetaTags from "@/components/seo/meta-tags";

export default function Home() {
  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: featuredProducts, isLoading: productsLoading } = useQuery({
    queryKey: ["/api/products/featured"],
  });

  const { data: featuredSellers, isLoading: sellersLoading } = useQuery({
    queryKey: ["/api/sellers/featured"],
  });

  const { data: blogPosts, isLoading: blogLoading } = useQuery({
    queryKey: ["/api/blog"],
  });

  return (
    <>
      <MetaTags 
        title="Bozorcha - O'zbek ishlab chiqaruvchilar uchun elektron bozor"
        description="O'zbekiston bo'ylab mahalliy ishlab chiqaruvchilar, fermerlar va hunarmandlar uchun zamonaviy elektron tijorat platformasi. Sifatli mahsulotlar va xizmatlarni onlayn xarid qiling."
        keywords="o'zbek bozor, elektron tijorat, mahalliy ishlab chiqaruvchilar, fermerlar, hunarmandchilik, onlayn savdo, o'zbekiston"
        type="website"
      />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="py-8">
        <div className="relative rounded-2xl overflow-hidden">
          <div 
            className="h-96 bg-gradient-to-r from-uzbek-blue via-uzbek-green to-uzbek-amber bg-cover bg-center relative" 
            style={{
              backgroundImage: "linear-gradient(rgba(37, 99, 235, 0.7), rgba(22, 163, 74, 0.7)), url('https://images.unsplash.com/photo-1555529669-2269763671c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080')"
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center text-center text-white">
              <div className="max-w-4xl px-6">
                <h1 className="text-4xl md:text-6xl font-bold mb-4" data-testid="text-hero-title">
                  Mahalliy ishlab chiqaruvchilardan<br />
                  <span className="text-uzbek-amber">to'g'ridan-to'g'ri</span>
                </h1>
                <p className="text-xl md:text-2xl mb-8 opacity-90" data-testid="text-hero-subtitle">
                  O'zbekistonning eng yaxshi fermer mahsulotlari, hunarmandchilik va milliy taomlarini kashf eting
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/products" data-testid="link-start-shopping">
                    <Button className="bg-white text-uzbek-blue px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-colors text-lg">
                      Xarid qilishni boshlash
                    </Button>
                  </Link>
                  <Link href="/become-seller" data-testid="link-become-seller">
                    <Button variant="outline" className="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white hover:text-uzbek-blue transition-colors text-lg">
                      Sotuvchi bo'ling
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-4" data-testid="text-categories-title">
            Mashhur toifalar
          </h2>
          <p className="text-lg text-gray-600" data-testid="text-categories-subtitle">
            Mahalliy ishlab chiqaruvchilardan eng sifatli mahsulotlar
          </p>
        </div>

        {categoriesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : Array.isArray(categories) && categories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.slice(0, 4).map((category: any) => (
              <CategoryCard 
                key={category.id} 
                category={category}
                productCount={Math.floor(Math.random() * 300) + 100} // This would come from a real count API
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500" data-testid="text-no-categories">
              Hozircha kategoriyalar mavjud emas
            </p>
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="py-12">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-products-title">
              Mashhur mahsulotlar
            </h2>
            <p className="text-lg text-gray-600" data-testid="text-products-subtitle">
              Mijozlar tomonidan eng ko'p sotib olinadigan mahsulotlar
            </p>
          </div>
          <Link href="/products" data-testid="link-view-all-products">
            <Button variant="ghost" className="hidden md:flex items-center space-x-2 text-uzbek-blue hover:text-blue-700 font-semibold">
              <span>Barchasini ko'rish</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-2xl h-96 animate-pulse" />
            ))}
          </div>
        ) : Array.isArray(featuredProducts) && featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.slice(0, 4).map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500" data-testid="text-no-products">
              Hozircha mashhur mahsulotlar mavjud emas
            </p>
          </div>
        )}

        <div className="text-center mt-8 md:hidden">
          <Link href="/products" data-testid="link-mobile-view-all">
            <Button className="bg-uzbek-blue text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors">
              Barchasini ko'rish
            </Button>
          </Link>
        </div>
      </section>

      {/* Seller Spotlight */}
      <section className="py-12 bg-gradient-to-r from-blue-50 to-green-50 rounded-2xl my-12">
        <div className="px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-4" data-testid="text-sellers-title">
              Eng yaxshi sotuvchilar
            </h2>
            <p className="text-lg text-gray-600" data-testid="text-sellers-subtitle">
              Sifatli mahsulot yetkazib beruvchi ishonchli sheriklar
            </p>
          </div>

          {sellersLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-200 rounded-2xl h-64 animate-pulse" />
              ))}
            </div>
          ) : Array.isArray(featuredSellers) && featuredSellers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredSellers.slice(0, 3).map((seller: any) => (
                <SellerCard 
                  key={seller.id} 
                  seller={seller}
                  productCount={Math.floor(Math.random() * 50) + 20} // This would come from a real count API
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500" data-testid="text-no-sellers">
                Hozircha sotuvchilar mavjud emas
              </p>
            </div>
          )}
        </div>
      </section>

      {/* AI Blog Section */}
      <section className="py-12">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-blog-title">
              Foydali maqolalar
            </h2>
            <p className="text-lg text-gray-600" data-testid="text-blog-subtitle">
              Sun'iy intellekt yordamida tayyorlangan qiziqarli ma'lumotlar
            </p>
          </div>
          <Link href="/blog" data-testid="link-view-all-blog">
            <Button variant="ghost" className="hidden md:flex items-center space-x-2 text-uzbek-blue hover:text-blue-700 font-semibold">
              <span>Barcha maqolalar</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {blogLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-2xl h-96 animate-pulse" />
            ))}
          </div>
        ) : Array.isArray(blogPosts) && blogPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.slice(0, 3).map((post: any) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500" data-testid="text-no-blog-posts">
              Hozircha maqolalar mavjud emas
            </p>
          </div>
        )}
      </section>

      {/* Value Proposition */}
      <section className="py-12">
        <div className="bg-gradient-to-r from-uzbek-blue to-uzbek-green rounded-2xl p-8 text-white">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-4" data-testid="text-value-title">
              Nega aynan Bozorcha?
            </h2>
            <p className="text-xl opacity-90" data-testid="text-value-subtitle">
              Mahalliy ishlab chiqaruvchilar va mijozlar uchun eng yaxshi platforma
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center" data-testid="card-guarantee">
              <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">100% Kafolat</h3>
              <p className="opacity-80">Barcha mahsulotlar sifat nazoratidan o'tgan va kafolatlangan</p>
            </div>

            <div className="text-center" data-testid="card-delivery">
              <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <Truck className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Tezkor Yetkazish</h3>
              <p className="opacity-80">Shahar bo'ylab 24 soat ichida bepul yetkazib berish xizmati</p>
            </div>

            <div className="text-center" data-testid="card-direct">
              <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <Handshake className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">To'g'ridan-to'g'ri</h3>
              <p className="opacity-80">Ishlab chiqaruvchilardan bevosita, oraliq xarajatlarsiz xarid qiling</p>
            </div>

            <div className="text-center" data-testid="card-support">
              <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <Headphones className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">24/7 Qo'llab-quvvatlash</h3>
              <p className="opacity-80">AI chatbot va jonli operatorlar orqali doimiy yordam</p>
            </div>
          </div>
        </div>
      </section>
      </main>
    </>
  );
}
