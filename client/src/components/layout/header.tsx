import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Heart, ShoppingCart, Search, Menu, User, Store } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import Navigation from "./navigation";

export default function Header() {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Mock cart count - in real app this would come from user's cart
  const cartCount = 3;

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <>
      {/* Main Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Brand */}
            <div className="flex items-center space-x-4">
              <Link href="/" data-testid="link-home">
                <div className="flex items-center space-x-2 cursor-pointer">
                  <div className="w-10 h-10 bg-gradient-to-br from-uzbek-blue to-uzbek-green rounded-xl flex items-center justify-center">
                    <Store className="text-white text-lg" />
                  </div>
                  <span className="text-2xl font-bold text-gray-900">Bozorcha</span>
                </div>
              </Link>
            </div>

            {/* Desktop Search Bar */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8">
              <form onSubmit={handleSearch} className="relative w-full">
                <Input
                  type="text"
                  placeholder="Mahsulotlarni qidiring..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl"
                  data-testid="input-search-desktop"
                />
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Button 
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-uzbek-blue hover:bg-blue-700 px-4 py-1.5 rounded-lg"
                  data-testid="button-search-desktop"
                >
                  Qidirish
                </Button>
              </form>
            </div>

            {/* Navigation Actions */}
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                className="hidden md:flex items-center space-x-1 text-gray-700 hover:text-uzbek-blue"
                data-testid="button-favorites"
              >
                <Heart className="h-5 w-5" />
                <span>Sevimlilar</span>
              </Button>
              
              <Link href="/cart" data-testid="link-cart">
                <Button variant="ghost" className="relative flex items-center space-x-1 text-gray-700 hover:text-uzbek-blue">
                  <ShoppingCart className="h-5 w-5" />
                  <span className="hidden sm:inline">Savatcha</span>
                  {cartCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 bg-cultural-red text-white text-xs rounded-full min-w-[1.25rem] h-5 flex items-center justify-center">
                      {cartCount}
                    </Badge>
                  )}
                </Button>
              </Link>
              
              <Button className="bg-uzbek-blue text-white hover:bg-blue-700" data-testid="button-login">
                <User className="h-4 w-4 mr-2" />
                Kirish
              </Button>

              {/* Mobile Menu */}
              <Sheet>
                <SheetTrigger asChild className="md:hidden">
                  <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80">
                  <div className="flex flex-col space-y-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-uzbek-blue to-uzbek-green rounded-lg flex items-center justify-center">
                        <Store className="text-white text-sm" />
                      </div>
                      <span className="text-xl font-bold">Bozorcha</span>
                    </div>
                    
                    <div className="space-y-2">
                      <Link href="/products" data-testid="link-mobile-products">
                        <Button variant="ghost" className="w-full justify-start">
                          Barcha mahsulotlar
                        </Button>
                      </Link>
                      <Link href="/blog" data-testid="link-mobile-blog">
                        <Button variant="ghost" className="w-full justify-start">
                          Blog
                        </Button>
                      </Link>
                      <Button variant="ghost" className="w-full justify-start" data-testid="button-mobile-favorites">
                        <Heart className="h-4 w-4 mr-2" />
                        Sevimlilar
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden px-4 pb-3">
          <form onSubmit={handleSearch} className="relative">
            <Input
              type="text"
              placeholder="Mahsulotlarni qidiring..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg"
              data-testid="input-search-mobile"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          </form>
        </div>
      </header>

      {/* Category Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-8 py-4 overflow-x-auto">
            {Array.isArray(categories) ? categories.map((category: any) => (
              <Link 
                key={category.id} 
                href={`/products?category=${category.id}`}
                data-testid={`link-category-${category.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <div className="flex items-center space-x-2 text-gray-700 hover:text-uzbek-blue transition-colors whitespace-nowrap cursor-pointer">
                  <i className={`${category.icon} text-${category.color}-600`}></i>
                  <span>{category.name}</span>
                </div>
              </Link>
            )) : null}
          </div>
        </div>
      </nav>
    </>
  );
}
