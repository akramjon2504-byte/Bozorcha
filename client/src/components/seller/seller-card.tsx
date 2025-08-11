import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, User } from "lucide-react";
import { Link } from "wouter";

interface SellerCardProps {
  seller: {
    id: string;
    businessName: string;
    specialization: string;
    experience: number;
    rating: string;
    totalReviews: number;
    isVerified: boolean;
    user: {
      fullName: string;
      avatar?: string;
    };
  };
  productCount?: number;
}

export default function SellerCard({ seller, productCount = 0 }: SellerCardProps) {
  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />);
    }
    
    const remainingStars = 5 - fullStars;
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />);
    }
    
    return stars;
  };

  const getColorBySpecialization = (specialization: string) => {
    const colorMap: Record<string, string> = {
      'Organik mahsulotlar': 'from-uzbek-blue to-uzbek-green',
      'Sopol va keramika': 'from-uzbek-amber to-cultural-red',
      'Milliy taomlar': 'from-uzbek-green to-uzbek-amber',
      default: 'from-uzbek-blue to-uzbek-green'
    };

    return colorMap[specialization] || colorMap.default;
  };

  const getIconBySpecialization = (specialization: string) => {
    const iconMap: Record<string, string> = {
      'Organik mahsulotlar': 'fas fa-seedling',
      'Sopol va keramika': 'fas fa-hammer',
      'Milliy taomlar': 'fas fa-cookie-bite',
      default: 'fas fa-user'
    };

    return iconMap[specialization] || iconMap.default;
  };

  return (
    <Card className="bg-white hover:shadow-lg transition-all duration-300 text-center" data-testid={`card-seller-${seller.id}`}>
      <CardContent className="p-6">
        <div className={`w-16 h-16 bg-gradient-to-br ${getColorBySpecialization(seller.specialization)} rounded-full mx-auto mb-4 flex items-center justify-center`}>
          {seller.user.avatar ? (
            <img 
              src={seller.user.avatar} 
              alt={seller.user.fullName}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <i className={`${getIconBySpecialization(seller.specialization)} text-white text-2xl`}></i>
          )}
        </div>
        
        <div className="flex items-center justify-center gap-2 mb-2">
          <h3 className="text-xl font-semibold text-gray-900" data-testid={`text-seller-name-${seller.id}`}>
            {seller.businessName || seller.user.fullName}
          </h3>
          {seller.isVerified && (
            <Badge variant="secondary" className="text-xs">
              Tasdiqlangan
            </Badge>
          )}
        </div>
        
        <p className="text-gray-600 mb-3" data-testid={`text-specialization-${seller.id}`}>
          {seller.specialization}
        </p>
        
        <div className="flex items-center justify-center space-x-1 mb-4">
          <div className="flex">
            {renderStars(parseFloat(seller.rating))}
          </div>
          <span className="text-sm text-gray-600 ml-2" data-testid={`text-rating-${seller.id}`}>
            {seller.rating} ({seller.totalReviews} baho)
          </span>
        </div>
        
        <div className="flex items-center justify-center space-x-4 text-sm text-gray-600 mb-4">
          <span data-testid={`text-product-count-${seller.id}`}>
            {productCount}+ mahsulot
          </span>
          <span data-testid={`text-experience-${seller.id}`}>
            {seller.experience} yil tajriba
          </span>
        </div>
        
        <Link href={`/sellers/${seller.id}`} data-testid={`link-seller-profile-${seller.id}`}>
          <Button className="w-full bg-uzbek-blue text-white hover:bg-blue-700 transition-colors">
            Profilni ko'rish
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
