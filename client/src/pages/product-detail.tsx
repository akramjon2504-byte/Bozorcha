import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Heart, Star, ShoppingCart, Truck, Shield, ArrowLeft, User } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ProductDetail() {
  const [, params] = useRoute("/products/:id");
  const productId = params?.id;
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useQuery({
    queryKey: ["/api/products", productId],
    enabled: !!productId,
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/cart", {
        userId: "mock-user-id", // In real app, this would come from auth
        productId,
        quantity
      });
    },
    onSuccess: () => {
      toast({
        title: "Savatga qo'shildi",
        description: "Mahsulot muvaffaqiyatli savatga qo'shildi",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: () => {
      toast({
        title: "Xatolik",
        description: "Mahsulotni savatga qo'shishda xatolik yuz berdi",
        variant: "destructive",
      });
    }
  });

  const addReviewMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/reviews", {
        userId: "mock-user-id", // In real app, this would come from auth
        productId,
        rating: newReview.rating,
        comment: newReview.comment
      });
    },
    onSuccess: () => {
      toast({
        title: "Sharh qo'shildi",
        description: "Sizning sharhingiz muvaffaqiyatli qo'shildi",
      });
      setNewReview({ rating: 5, comment: '' });
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId] });
    },
    onError: () => {
      toast({
        title: "Xatolik",
        description: "Sharh qo'shishda xatolik yuz berdi",
        variant: "destructive",
      });
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-32 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="h-96 bg-gray-200 rounded-2xl"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-16 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Mahsulot topilmadi</h1>
          <Link href="/products">
            <Button className="bg-uzbek-blue hover:bg-blue-700">
              Mahsulotlarga qaytish
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    return new Intl.NumberFormat('uz-UZ').format(num);
  };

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

  const images = product?.images && Array.isArray(product.images) && product.images.length > 0 
    ? product.images 
    : ['https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600'];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="mb-8">
          <Link href="/products" data-testid="link-back-to-products">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Mahsulotlarga qaytish
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100">
              <img
                src={images[selectedImage]}
                alt={product?.name || 'Mahsulot rasmi'}
                className="w-full h-full object-cover"
                data-testid="img-product-main"
              />
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 ${
                      selectedImage === index ? 'border-uzbek-blue' : 'border-gray-200'
                    }`}
                    data-testid={`button-image-${index}`}
                  >
                    <img
                      src={image}
                      alt={`${product?.name || 'Mahsulot'} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {product?.isNew && <Badge className="bg-uzbek-green">Yangi</Badge>}
                {product?.isOrganic && <Badge className="bg-uzbek-green">Organik</Badge>}
                {product?.isFeatured && <Badge className="bg-uzbek-amber">Mashhur</Badge>}
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-product-name">
                {product?.name || 'Mahsulot nomi'}
              </h1>
              <Link href={`/sellers/${product?.seller?.id || ''}`} data-testid="link-seller-profile">
                <p className="text-lg text-uzbek-blue hover:text-blue-700 cursor-pointer">
                  {product?.seller?.businessName || product?.seller?.user?.fullName || 'Sotuvchi'}
                </p>
              </Link>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex">
                {renderStars(parseFloat(product?.rating || '0'))}
              </div>
              <span className="text-lg font-medium" data-testid="text-product-rating">
                {product?.rating || '0'}
              </span>
              <span className="text-gray-500" data-testid="text-review-count">
                ({product?.totalReviews || 0} ta sharh)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-gray-900" data-testid="text-product-price">
                {formatPrice(product?.price || '0')} so'm
              </span>
              {product?.originalPrice && (
                <span className="text-xl text-gray-500 line-through" data-testid="text-original-price">
                  {formatPrice(product.originalPrice)} so'm
                </span>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold mb-2">Tavsif</h3>
              <p className="text-gray-600" data-testid="text-product-description">
                {product?.description || product?.aiDescription || 'Mahsulot tavsifi mavjud emas'}
              </p>
            </div>

            {/* Quantity and Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium">Miqdor:</label>
                <Select value={quantity.toString()} onValueChange={(value) => setQuantity(parseInt(value))}>
                  <SelectTrigger className="w-24" data-testid="select-quantity">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[...Array(10)].map((_, i) => (
                      <SelectItem key={i + 1} value={(i + 1).toString()}>
                        {i + 1}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-4">
                <Button 
                  className="flex-1 bg-uzbek-blue hover:bg-blue-700"
                  onClick={() => addToCartMutation.mutate()}
                  disabled={addToCartMutation.isPending}
                  data-testid="button-add-to-cart"
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  {addToCartMutation.isPending ? 'Qo\'shilmoqda...' : 'Savatga qo\'shish'}
                </Button>
                <Button variant="outline" size="icon" data-testid="button-add-to-favorites">
                  <Heart className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Delivery Info */}
            <div className="bg-blue-50 rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-uzbek-blue" />
                <span className="font-medium">Bepul yetkazib berish</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-uzbek-green" />
                <span className="font-medium">100% sifat kafolati</span>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Reviews List */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold mb-6" data-testid="text-reviews-title">
                Mijozlar sharhlari ({Array.isArray(product?.reviews) ? product.reviews.length : 0})
              </h2>
              
              {Array.isArray(product?.reviews) && product.reviews.length > 0 ? (
                <div className="space-y-6">
                  {product.reviews.map((review: any) => (
                    <Card key={review.id} data-testid={`card-review-${review.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-gray-500" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-medium" data-testid={`text-reviewer-name-${review.id}`}>
                                {review?.user?.fullName || 'Mijoz'}
                              </span>
                              <div className="flex">
                                {renderStars(review?.rating || 0)}
                              </div>
                            </div>
                            <p className="text-gray-600" data-testid={`text-review-comment-${review.id}`}>
                              {review?.comment || ''}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500" data-testid="text-no-reviews">
                    Hali hech kim sharh qoldirmagan. Birinchi bo'ling!
                  </p>
                </div>
              )}
            </div>

            {/* Add Review */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle data-testid="text-add-review-title">Sharh qoldiring</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Reyting</label>
                    <Select 
                      value={newReview.rating.toString()} 
                      onValueChange={(value) => setNewReview(prev => ({ ...prev, rating: parseInt(value) }))}
                    >
                      <SelectTrigger data-testid="select-review-rating">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[5, 4, 3, 2, 1].map(rating => (
                          <SelectItem key={rating} value={rating.toString()}>
                            <div className="flex items-center gap-2">
                              {renderStars(rating)}
                              <span>({rating})</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Sharh</label>
                    <Textarea
                      value={newReview.comment}
                      onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                      placeholder="Mahsulot haqida fikringizni yozing..."
                      data-testid="textarea-review-comment"
                    />
                  </div>
                  
                  <Button 
                    className="w-full bg-uzbek-blue hover:bg-blue-700"
                    onClick={() => addReviewMutation.mutate()}
                    disabled={addReviewMutation.isPending || !newReview.comment.trim()}
                    data-testid="button-submit-review"
                  >
                    {addReviewMutation.isPending ? 'Qo\'shilmoqda...' : 'Sharh qo\'shish'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
