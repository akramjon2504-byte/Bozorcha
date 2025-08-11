import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Cart() {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderForm, setOrderForm] = useState({
    deliveryAddress: '',
    phone: '',
    notes: ''
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: cartItems, isLoading } = useQuery({
    queryKey: ["/api/cart"],
    queryFn: () => {
      // Mock user ID - in real app this would come from auth
      return fetch(`/api/cart?userId=mock-user-id`).then(res => res.json());
    }
  });

  const updateQuantityMutation = useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: string; quantity: number }) => {
      return apiRequest("PUT", `/api/cart/${itemId}`, { quantity });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: () => {
      toast({
        title: "Xatolik",
        description: "Miqdorni o'zgartirishda xatolik yuz berdi",
        variant: "destructive",
      });
    }
  });

  const removeItemMutation = useMutation({
    mutationFn: async (itemId: string) => {
      return apiRequest("DELETE", `/api/cart/${itemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Olib tashlandi",
        description: "Mahsulot savatchadan olib tashlandi",
      });
    },
    onError: () => {
      toast({
        title: "Xatolik",
        description: "Mahsulotni olib tashlashda xatolik yuz berdi",
        variant: "destructive",
      });
    }
  });

  const createOrderMutation = useMutation({
    mutationFn: async () => {
      const total = calculateTotal();
      const order = {
        userId: "mock-user-id",
        totalAmount: total.toString(),
        deliveryAddress: orderForm.deliveryAddress,
        phone: orderForm.phone,
        notes: orderForm.notes
      };

      const items = cartItems.map((item: any) => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price
      }));

      return apiRequest("POST", "/api/orders", { order, items });
    },
    onSuccess: () => {
      toast({
        title: "Buyurtma qabul qilindi",
        description: "Sizning buyurtmangiz muvaffaqiyatli qabul qilindi",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      setIsCheckingOut(false);
      setOrderForm({ deliveryAddress: '', phone: '', notes: '' });
    },
    onError: () => {
      toast({
        title: "Xatolik",
        description: "Buyurtma qilishda xatolik yuz berdi",
        variant: "destructive",
      });
    }
  });

  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    return new Intl.NumberFormat('uz-UZ').format(num);
  };

  const calculateTotal = () => {
    if (!cartItems || cartItems.length === 0) return 0;
    return cartItems.reduce((total: number, item: any) => {
      return total + (parseFloat(item.product.price) * item.quantity);
    }, 0);
  };

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateQuantityMutation.mutate({ itemId, quantity: newQuantity });
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderForm.deliveryAddress.trim() || !orderForm.phone.trim()) {
      toast({
        title: "To'ldirilmagan maydonlar",
        description: "Iltimos, barcha majburiy maydonlarni to'ldiring",
        variant: "destructive",
      });
      return;
    }
    createOrderMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-48"></div>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8" data-testid="text-cart-title">
          Savat ({cartItems?.length || 0})
        </h1>

        {!cartItems || cartItems.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-6 flex items-center justify-center">
              <ShoppingBag className="h-12 w-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4" data-testid="text-empty-cart-title">
              Savatingiz bo'sh
            </h2>
            <p className="text-gray-600 mb-8" data-testid="text-empty-cart-message">
              Mahsulotlarni qo'shish uchun katalogga o'ting
            </p>
            <Link href="/products" data-testid="link-continue-shopping">
              <Button className="bg-uzbek-blue hover:bg-blue-700 px-8 py-3">
                Xaridni davom ettirish
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item: any) => (
                <Card key={item.id} data-testid={`card-cart-item-${item.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={item.product.images?.[0] || 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=300'}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                          data-testid={`img-cart-item-${item.id}`}
                        />
                      </div>
                      
                      <div className="flex-1">
                        <Link href={`/products/${item.product.id}`} data-testid={`link-cart-product-${item.id}`}>
                          <h3 className="font-semibold text-gray-900 hover:text-uzbek-blue transition-colors cursor-pointer">
                            {item.product.name}
                          </h3>
                        </Link>
                        <p className="text-sm text-gray-600" data-testid={`text-cart-seller-${item.id}`}>
                          {item.product.seller.businessName || item.product.seller.user.fullName}
                        </p>
                        <p className="text-lg font-semibold text-gray-900 mt-1" data-testid={`text-cart-price-${item.id}`}>
                          {formatPrice(item.product.price)} so'm
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="flex items-center border rounded-lg">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1 || updateQuantityMutation.isPending}
                            data-testid={`button-decrease-${item.id}`}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="px-3 py-1 min-w-[3rem] text-center" data-testid={`text-quantity-${item.id}`}>
                            {item.quantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                            disabled={updateQuantityMutation.isPending}
                            data-testid={`button-increase-${item.id}`}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeItemMutation.mutate(item.id)}
                          disabled={removeItemMutation.isPending}
                          className="text-cultural-red hover:text-red-700"
                          data-testid={`button-remove-${item.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary */}
            <div>
              <Card className="sticky top-8">
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold mb-4" data-testid="text-order-summary">
                    Buyurtma xulosasi
                  </h2>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between">
                      <span>Mahsulotlar:</span>
                      <span data-testid="text-subtotal">
                        {formatPrice(calculateTotal().toString())} so'm
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Yetkazib berish:</span>
                      <span className="text-uzbek-green font-medium">Bepul</span>
                    </div>
                    <div className="border-t pt-3 flex justify-between text-lg font-semibold">
                      <span>Jami:</span>
                      <span data-testid="text-total">
                        {formatPrice(calculateTotal().toString())} so'm
                      </span>
                    </div>
                  </div>

                  {!isCheckingOut ? (
                    <Button 
                      className="w-full bg-uzbek-blue hover:bg-blue-700"
                      onClick={() => setIsCheckingOut(true)}
                      data-testid="button-proceed-checkout"
                    >
                      Buyurtma berish
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  ) : (
                    <form onSubmit={handleCheckout} className="space-y-4">
                      <div>
                        <Label htmlFor="address" className="text-sm font-medium">
                          Yetkazib berish manzili *
                        </Label>
                        <Textarea
                          id="address"
                          value={orderForm.deliveryAddress}
                          onChange={(e) => setOrderForm(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                          placeholder="To'liq manzilni kiriting"
                          data-testid="textarea-delivery-address"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="phone" className="text-sm font-medium">
                          Telefon raqami *
                        </Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={orderForm.phone}
                          onChange={(e) => setOrderForm(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="+998 90 123 45 67"
                          data-testid="input-phone"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="notes" className="text-sm font-medium">
                          Qo'shimcha izohlar
                        </Label>
                        <Textarea
                          id="notes"
                          value={orderForm.notes}
                          onChange={(e) => setOrderForm(prev => ({ ...prev, notes: e.target.value }))}
                          placeholder="Maxsus ko'rsatmalar (ixtiyoriy)"
                          data-testid="textarea-notes"
                        />
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsCheckingOut(false)}
                          className="flex-1"
                          data-testid="button-cancel-checkout"
                        >
                          Bekor qilish
                        </Button>
                        <Button
                          type="submit"
                          disabled={createOrderMutation.isPending}
                          className="flex-1 bg-uzbek-blue hover:bg-blue-700"
                          data-testid="button-place-order"
                        >
                          {createOrderMutation.isPending ? 'Yuborilmoqda...' : 'Buyurtma berish'}
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
