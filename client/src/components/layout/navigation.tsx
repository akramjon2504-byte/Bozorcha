import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  Package, 
  ShoppingCart, 
  FileText, 
  User,
  Menu,
  X,
  Shield,
  Settings,
  CreditCard
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface NavigationItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  description?: string;
}

export default function Navigation() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  
  const mainNavItems: NavigationItem[] = [
    {
      label: "Bosh sahifa",
      path: "/",
      icon: <Home className="w-4 h-4" />,
      description: "Asosiy sahifa va mashhur mahsulotlar"
    },
    {
      label: "Mahsulotlar",
      path: "/products", 
      icon: <Package className="w-4 h-4" />,
      description: "Barcha mahsulotlar katalogi"
    },
    {
      label: "Savat",
      path: "/cart",
      icon: <ShoppingCart className="w-4 h-4" />,
      description: "Xarid qilish savati"
    },
    {
      label: "Blog",
      path: "/blog",
      icon: <FileText className="w-4 h-4" />,
      description: "Foydali maqolalar va maslahatlar"
    }
  ];

  const userNavItems: NavigationItem[] = [
    {
      label: "Profil",
      path: "/profile",
      icon: <User className="w-4 h-4" />,
      description: "Shaxsiy ma'lumotlar"
    },
    {
      label: "To'lovlar",
      path: "/payments", 
      icon: <CreditCard className="w-4 h-4" />,
      description: "To'lov usullari va tarixi"
    },
    {
      label: "Xavfsizlik",
      path: "/security",
      icon: <Shield className="w-4 h-4" />,
      description: "Hisobot xavfsizligi sozlamalari"
    },
    {
      label: "Admin Panel",
      path: "/admin",
      icon: <Settings className="w-4 h-4" />,
      description: "Administrativ panel"
    }
  ];

  const isActiveLink = (path: string) => {
    if (path === "/") {
      return location === "/";
    }
    return location.startsWith(path);
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex items-center space-x-6">
        {mainNavItems.map((item) => (
          <Link key={item.path} to={item.path}>
            <Button
              variant={isActiveLink(item.path) ? "default" : "ghost"}
              size="sm"
              className="flex items-center gap-2"
            >
              {item.icon}
              {item.label}
            </Button>
          </Link>
        ))}
      </nav>

      {/* Mobile Navigation */}
      <div className="md:hidden">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80">
            <SheetHeader>
              <SheetTitle className="text-left">
                🏪 Bozorcha
              </SheetTitle>
              <SheetDescription className="text-left">
                O'zbek ishlab chiqaruvchilar bozori
              </SheetDescription>
            </SheetHeader>
            
            <div className="mt-6 space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
                  Asosiy bo'limlar
                </h3>
                <div className="space-y-1">
                  {mainNavItems.map((item) => (
                    <Link key={item.path} to={item.path}>
                      <div
                        className={`
                          flex items-center gap-3 px-3 py-2 rounded-lg transition-colors cursor-pointer
                          ${isActiveLink(item.path) 
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' 
                            : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                          }
                        `}
                        onClick={() => setIsOpen(false)}
                      >
                        {item.icon}
                        <div>
                          <div className="font-medium">{item.label}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {item.description}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
                  Foydalanuvchi
                </h3>
                <div className="space-y-1">
                  {userNavItems.map((item) => (
                    <Link key={item.path} to={item.path}>
                      <div
                        className={`
                          flex items-center gap-3 px-3 py-2 rounded-lg transition-colors cursor-pointer
                          ${isActiveLink(item.path) 
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' 
                            : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                          }
                        `}
                        onClick={() => setIsOpen(false)}
                      >
                        {item.icon}
                        <div>
                          <div className="font-medium">{item.label}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {item.description}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}