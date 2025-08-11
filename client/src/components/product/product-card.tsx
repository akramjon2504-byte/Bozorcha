import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Star, ShoppingCart } from "lucide-react";
import { Link } from "wouter";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    price: string;
    originalPrice?: string;
    images: string[];
    rating: string;
    totalReviews: number;
    isNew?: boolean;
    isOrganic?: boolean;
    isFeatured?: boolean;
    seller: {
      businessName: string;
      user: {
        fullName: string;
      };
    };
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    return new Intl.NumberFormat('uz-UZ').format(num);
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />);
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" className="w-3 h-3 fill-yellow-400/50 text-yellow-400" />);
    }

    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-3 h-3 text-gray-300" />);
    }

    return stars;
  };

  const imageUrl = product.images && product.images.length > 0 
    ? product.images[0] 
    : 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600';

  return (
    <Card className="group cursor-pointer bg-white hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100" data-testid={`card-product-${product.id}`}>
      <div className="relative">
        <div 
          className="h-48 bg-cover bg-center"
          style={{ backgroundImage: `url(${imageUrl})` }}
        />
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 w-8 h-8 bg-white/80 rounded-full hover:bg-white transition-colors"
          data-testid={`button-favorite-${product.id}`}
        >
          <Heart className="h-4 w-4 text-gray-400 hover:text-red-500" />
        </Button>
        
        {product.isNew && (
          <Badge className="absolute top-3 left-3 bg-uzbek-green text-white">
            Yangi
          </Badge>
        )}
        
        {product.isOrganic && (
          <Badge className="absolute top-3 left-3 bg-uzbek-green text-white">
            Organik
          </Badge>
        )}
        
        {product.isFeatured && (
          <Badge className="absolute top-3 left-3 bg-uzbek-amber text-white">
            Mashhur
          </Badge>
        )}
        
        {product.originalPrice && (
          <Badge className="absolute top-3 left-3 bg-cultural-red text-white">
            -{Math.round(((parseFloat(product.originalPrice) - parseFloat(product.price)) / parseFloat(product.originalPrice)) * 100)}%
          </Badge>
        )}
      </div>
      
      <CardContent className="p-4">
        <Link href={`/products/${product.id}`} data-testid={`link-product-${product.id}`}>
          <h3 className="font-semibold text-gray-900 mb-1 hover:text-uzbek-blue transition-colors" data-testid={`text-product-name-${product.id}`}>
            {product.name}
          </h3>
        </Link>
        
        <p className="text-sm text-gray-600 mb-2" data-testid={`text-seller-${product.id}`}>
          {product.seller.businessName || product.seller.user.fullName}
        </p>
        
        <div className="flex items-center space-x-1 mb-3">
          <div className="flex">
            {renderStars(parseFloat(product.rating))}
          </div>
          <span className="text-xs text-gray-500" data-testid={`text-reviews-${product.id}`}>
            ({product.totalReviews} baho)
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-lg font-bold text-gray-900" data-testid={`text-price-${product.id}`}>
              {formatPrice(product.price)} so'm
            </span>
            {product.originalPrice && (
              <span className="text-sm text-gray-500 line-through" data-testid={`text-original-price-${product.id}`}>
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          <Button 
            size="icon"
            className="bg-uzbek-blue text-white hover:bg-blue-700 transition-colors group-hover:scale-110"
            data-testid={`button-add-to-cart-${product.id}`}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
