import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface CategoryCardProps {
  category: {
    id: string;
    name: string;
    description: string;
    icon: string;
    color: string;
  };
  productCount?: number;
  imageUrl?: string;
}

export default function CategoryCard({ category, productCount = 0, imageUrl }: CategoryCardProps) {
  const defaultImage = getCategoryImage(category.name);
  
  return (
    <Link href={`/products?category=${category.id}`} data-testid={`link-category-${category.id}`}>
      <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100">
        <div 
          className="h-48 bg-cover bg-center"
          style={{ 
            backgroundImage: `url(${imageUrl || defaultImage})` 
          }}
        />
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-2">
            <i className={`${category.icon} text-${category.color}-600 text-2xl`}></i>
            <h3 className="text-xl font-semibold text-gray-900" data-testid={`text-category-name-${category.id}`}>
              {category.name}
            </h3>
          </div>
          <p className="text-gray-600 mb-4" data-testid={`text-category-description-${category.id}`}>
            {category.description}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500" data-testid={`text-product-count-${category.id}`}>
              {productCount}+ mahsulot
            </span>
            <ArrowRight className="text-uzbek-blue group-hover:translate-x-1 transition-transform h-5 w-5" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function getCategoryImage(categoryName: string): string {
  const categoryImages: Record<string, string> = {
    'Qishloq mahsulotlari': 'https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
    'Hunarmandchilik': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
    'Milliy taomlar': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
    'Kiyim-kechak': 'https://images.unsplash.com/photo-1544441893-675973e31985?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
    'Uy buyumlari': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600',
    default: 'https://images.unsplash.com/photo-1555529669-2269763671c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600'
  };

  return categoryImages[categoryName] || categoryImages.default;
}
