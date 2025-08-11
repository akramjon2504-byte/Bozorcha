import { Link } from "wouter";
import { Store, Facebook, Send, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand and Description */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-uzbek-blue to-uzbek-green rounded-xl flex items-center justify-center">
                <Store className="text-white text-lg" />
              </div>
              <span className="text-2xl font-bold">Bozorcha</span>
            </div>
            <p className="text-gray-300 mb-6">
              O'zbekistonning eng yirik mahalliy mahsulotlar marketi. Fermerlar, hunarmandlar va oshpazlarni mijozlar bilan bog'laymiz.
            </p>
            <div className="flex space-x-4">
              <Button
                variant="ghost"
                size="icon"
                className="w-10 h-10 bg-gray-800 rounded-lg hover:bg-uzbek-blue transition-colors"
                data-testid="link-facebook"
              >
                <Facebook className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="w-10 h-10 bg-gray-800 rounded-lg hover:bg-uzbek-blue transition-colors"
                data-testid="link-telegram"
              >
                <Send className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="w-10 h-10 bg-gray-800 rounded-lg hover:bg-uzbek-blue transition-colors"
                data-testid="link-instagram"
              >
                <Instagram className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Tezkor havolalar</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/about" data-testid="link-about">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Biz haqimizda
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" data-testid="link-how-it-works">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Qanday ishlaydi
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/become-seller" data-testid="link-become-seller">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Sotuvchi bo'ling
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/guarantee" data-testid="link-guarantee">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Kafolat dasturi
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/delivery" data-testid="link-delivery">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Yetkazish va to'lov
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Kategoriyalar</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/products?category=farm-products" data-testid="link-category-farm">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Qishloq mahsulotlari
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/products?category=handicrafts" data-testid="link-category-handicrafts">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Hunarmandchilik
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/products?category=food" data-testid="link-category-food">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Milliy taomlar
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/products?category=clothing" data-testid="link-category-clothing">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Kiyim-kechak
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/products?category=home" data-testid="link-category-home">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Uy buyumlari
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Yordam</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/contact" data-testid="link-contact">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Bog'lanish
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/faq" data-testid="link-faq">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Ko'p so'raladigan savollar
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/track-order" data-testid="link-track-order">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Buyurtmani kuzatish
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/returns" data-testid="link-returns">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Qaytarish siyosati
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/privacy" data-testid="link-privacy">
                  <span className="text-gray-300 hover:text-white transition-colors cursor-pointer">
                    Maxfiylik siyosati
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2024 Bozorcha. Barcha huquqlar himoyalangan.
            </p>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <span className="text-gray-400 text-sm">To'lov usullari:</span>
              <div className="flex space-x-2">
                <div className="w-8 h-6 bg-gray-700 rounded flex items-center justify-center">
                  <span className="text-white text-xs">VISA</span>
                </div>
                <div className="w-8 h-6 bg-gray-700 rounded flex items-center justify-center">
                  <span className="text-white text-xs">MC</span>
                </div>
                <div className="w-8 h-6 bg-gray-700 rounded flex items-center justify-center">
                  <span className="text-white text-xs">UzCard</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
