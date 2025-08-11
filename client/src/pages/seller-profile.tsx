import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Star, MapPin, Phone, Mail, Calendar, Award, Verified } from "lucide-react";
import ProductCard from "@/components/product/product-card";

export default function SellerProfile() {
  const [, params] = useRoute("/sellers/:id");
  const sellerId = params?.id;

  const { data: seller, isLoading: sellerLoading } = useQuery({
    queryKey: ["/api/sellers", sellerId],
    enabled: !!sellerId,
  });

  const { data: sellerProducts, isLoading: productsLoading } = useQuery({
    queryKey: ["/api/products", { sellerId }],
    enabled: !!sellerId,
  });

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />);
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" className="w-4 h-4 fill-yellow-400/50 text-yellow-400" />);
    }

    const remainingStars = 5 - Math.ceil(rating);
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

  if (sellerLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-32 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 space-y-4">
                <div className="h-64 bg-gray-200 rounded-2xl"></div>
                <div className="h-32 bg-gray-200 rounded-2xl"></div>
              </div>
              <div className="lg:col-span-2 space-y-4">
                <div className="h-8 bg-gray-200 rounded w-48"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-80 bg-gray-200 rounded-2xl"></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Sotuvchi topilmadi</h1>
          <Link href="/products">
            <Button className="bg-uzbek-blue hover:bg-blue-700">
              Mahsulotlarga qaytish
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link href="/products" data-testid="link-back-to-products">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Mahsulotlarga qaytish
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Seller Info Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Card */}
            <Card>
              <CardContent className="p-6 text-center">
                <div className={`w-24 h-24 bg-gradient-to-br ${getColorBySpecialization(seller.specialization)} rounded-full mx-auto mb-4 flex items-center justify-center`}>
                  {seller.user.avatar ? (
                    <img 
                      src={seller.user.avatar} 
                      alt={seller.user.fullName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <i className={`${getIconBySpecialization(seller.specialization)} text-white text-3xl`}></i>
                  )}
                </div>

                <div className="flex items-center justify-center gap-2 mb-2">
                  <h1 className="text-2xl font-bold text-gray-900" data-testid="text-seller-name">
                    {seller.businessName || seller.user.fullName}
                  </h1>
                  {seller.isVerified && (
                    <Verified className="h-6 w-6 text-uzbek-blue" />
                  )}
                </div>

                <p className="text-gray-600 mb-4" data-testid="text-seller-specialization">
                  {seller.specialization}
                </p>

                <div className="flex items-center justify-center gap-1 mb-4">
                  <div className="flex">
                    {renderStars(parseFloat(seller.rating))}
                  </div>
                  <span className="text-lg font-semibold ml-2" data-testid="text-seller-rating">
                    {seller.rating}
                  </span>
                  <span className="text-gray-500" data-testid="text-seller-reviews">
                    ({seller.totalReviews} baho)
                  </span>
                </div>

                {seller.description && (
                  <p className="text-gray-600 text-sm mb-4" data-testid="text-seller-description">
                    {seller.description}
                  </p>
                )}

                <div className="flex gap-2 justify-center">
                  <Button variant="outline" size="sm" data-testid="button-contact-seller">
                    <Phone className="h-4 w-4 mr-1" />
                    Bog'lanish
                  </Button>
                  <Button variant="outline" size="sm" data-testid="button-message-seller">
                    <Mail className="h-4 w-4 mr-1" />
                    Xabar
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Stats Card */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Statistika</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-uzbek-green" />
                      <span className="text-sm">Tajriba</span>
                    </div>
                    <span className="font-semibold" data-testid="text-seller-experience">
                      {seller.experience} yil
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-uzbek-blue" />
                      <span className="text-sm">Mahsulotlar</span>
                    </div>
                    <span className="font-semibold" data-testid="text-seller-product-count">
                      {sellerProducts?.length || 0} ta
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-yellow-400" />
                      <span className="text-sm">Reyting</span>
                    </div>
                    <span className="font-semibold">
                      {seller.rating}/5.0
                    </span>
                  </div>

                  {seller.isVerified && (
                    <div className="pt-3 border-t">
                      <Badge className="w-full justify-center bg-uzbek-green hover:bg-green-700">
                        <Verified className="h-4 w-4 mr-1" />
                        Tasdiqlangan sotuvchi
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Guarantees Card */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Kafolatlar</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-uzbek-green">
                    <i className="fas fa-check-circle"></i>
                    <span>Sifat kafolati</span>
                  </div>
                  <div className="flex items-center gap-2 text-uzbek-green">
                    <i className="fas fa-truck"></i>
                    <span>Tezkor yetkazish</span>
                  </div>
                  <div className="flex items-center gap-2 text-uzbek-green">
                    <i className="fas fa-undo"></i>
                    <span>Qaytarish imkoniyati</span>
                  </div>
                  <div className="flex items-center gap-2 text-uzbek-green">
                    <i className="fas fa-headset"></i>
                    <span>24/7 qo'llab-quvvatlash</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Products Section */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900" data-testid="text-seller-products-title">
                Sotuvchi mahsulotlari
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500" data-testid="text-products-count">
                  {sellerProducts?.length || 0} ta mahsulot
                </span>
              </div>
            </div>

            {productsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-gray-200 rounded-2xl h-80 animate-pulse" />
                ))}
              </div>
            ) : sellerProducts && sellerProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {sellerProducts.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <i className="fas fa-box text-gray-400 text-3xl"></i>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2" data-testid="text-no-products-title">
                  Hali mahsulotlar yo'q
                </h3>
                <p className="text-gray-600 mb-6" data-testid="text-no-products-message">
                  Bu sotuvchi hali mahsulotlarini qo'shmagan
                </p>
                <Link href="/products" data-testid="link-browse-other-products">
                  <Button className="bg-uzbek-blue hover:bg-blue-700">
                    Boshqa mahsulotlarni ko'rish
                  </Button>
                </Link>
              </div>
            )}

            {/* Load More */}
            {sellerProducts && sellerProducts.length > 8 && (
              <div className="text-center mt-8">
                <Button variant="outline" className="px-8 py-3" data-testid="button-load-more-products">
                  Ko'proq mahsulotlar
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
