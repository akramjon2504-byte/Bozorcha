import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  CreditCard, 
  Banknote, 
  QrCode, 
  Check,
  AlertCircle,
  Shield,
  Clock,
  ArrowLeft
} from "lucide-react";
import { Link } from "wouter";

interface PaymentMethod {
  id: string;
  name: string;
  type: "card" | "bank" | "digital" | "cash";
  icon: React.ReactNode;
  description: string;
  fee: string;
  processingTime: string;
  isPopular?: boolean;
}

export default function PaymentsPage() {
  const [selectedMethod, setSelectedMethod] = useState<string>("");
  const [amount, setAmount] = useState<string>("125000");

  const paymentMethods: PaymentMethod[] = [
    {
      id: "humo",
      name: "Humo",
      type: "card",
      icon: <CreditCard className="w-5 h-5" />,
      description: "O'zbekistonning milliy to'lov tizimi",
      fee: "0%",
      processingTime: "Bir zumda",
      isPopular: true
    },
    {
      id: "uzcard",
      name: "UzCard",
      type: "card", 
      icon: <CreditCard className="w-5 h-5" />,
      description: "O'zbekiston Respublikasining to'lov tizimi",
      fee: "0%",
      processingTime: "Bir zumda",
      isPopular: true
    },
    {
      id: "click",
      name: "Click",
      type: "digital",
      icon: <QrCode className="w-5 h-5" />,
      description: "Raqamli to'lov xizmati",
      fee: "0.5%",
      processingTime: "Bir zumda"
    },
    {
      id: "payme",
      name: "Payme",
      type: "digital", 
      icon: <QrCode className="w-5 h-5" />,
      description: "Mobil to'lov xizmati",
      fee: "0.5%",
      processingTime: "Bir zumda"
    },
    {
      id: "paypal",
      name: "PayPal",
      type: "digital",
      icon: <CreditCard className="w-5 h-5" />,
      description: "Xalqaro to'lov tizimi",
      fee: "2.9%",
      processingTime: "2-3 daqiqa"
    },
    {
      id: "bank-transfer",
      name: "Bank o'tkazmasi",
      type: "bank",
      icon: <Banknote className="w-5 h-5" />,
      description: "To'g'ridan-to'g'ri bank hisobiga",
      fee: "1%",
      processingTime: "1-2 ish kuni"
    },
    {
      id: "cash-delivery",
      name: "Naqd pul",
      type: "cash",
      icon: <Banknote className="w-5 h-5" />,
      description: "Yetkazib berish vaqtida to'lash",
      fee: "0%",
      processingTime: "Yetkazib berish vaqtida"
    }
  ];

  const getMethodColor = (type: string) => {
    switch (type) {
      case "card": return "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800";
      case "digital": return "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800";
      case "bank": return "bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800";
      case "cash": return "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800";
      default: return "bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-6">
          <Link to="/cart">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Savatga qaytish
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              💳 To'lov qilish
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Qulay to'lov usulini tanlang
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* To'lov usullari */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>To'lov usulini tanlang</CardTitle>
                <CardDescription>
                  Sizga qulay bo'lgan to'lov usulini tanlang
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      className={`
                        relative p-4 rounded-lg border-2 cursor-pointer transition-all
                        ${selectedMethod === method.id 
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                          : getMethodColor(method.type)
                        }
                        hover:border-blue-300 dark:hover:border-blue-700
                      `}
                      onClick={() => setSelectedMethod(method.id)}
                    >
                      {method.isPopular && (
                        <Badge className="absolute -top-2 -right-2 bg-green-600">
                          Mashhur
                        </Badge>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white dark:bg-gray-800 rounded-lg">
                            {method.icon}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                              {method.name}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              {method.description}
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                            <Shield className="w-4 h-4" />
                            Komissiya: {method.fee}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 mt-1">
                            <Clock className="w-4 h-4" />
                            {method.processingTime}
                          </div>
                        </div>
                      </div>
                      
                      {selectedMethod === method.id && (
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {selectedMethod && (
                  <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="flex items-center gap-2 text-blue-800 dark:text-blue-200 mb-2">
                      <AlertCircle className="w-4 h-4" />
                      <span className="font-medium">To'lov ma'lumotlari</span>
                    </div>
                    
                    {selectedMethod === "humo" || selectedMethod === "uzcard" ? (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="card-number">Karta raqami</Label>
                          <Input 
                            id="card-number"
                            placeholder="0000 0000 0000 0000"
                            className="mt-1"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="expiry">Amal qilish muddati</Label>
                            <Input 
                              id="expiry"
                              placeholder="MM/YY"
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label htmlFor="cvv">CVV kod</Label>
                            <Input 
                              id="cvv"
                              placeholder="123"
                              type="password"
                              className="mt-1"
                            />
                          </div>
                        </div>
                      </div>
                    ) : selectedMethod === "click" || selectedMethod === "payme" ? (
                      <div>
                        <Label htmlFor="phone">Telefon raqami</Label>
                        <Input 
                          id="phone"
                          placeholder="+998 90 123 45 67"
                          className="mt-1"
                        />
                      </div>
                    ) : selectedMethod === "bank-transfer" ? (
                      <div className="text-sm text-blue-700 dark:text-blue-300">
                        <p>Bank ma'lumotlari:</p>
                        <div className="mt-2 font-mono bg-white dark:bg-gray-800 p-3 rounded">
                          <p>Bank: O'zsanoatqurilishbank</p>
                          <p>Hisob raqami: 20214000600123456789</p>
                          <p>MFO: 00421</p>
                          <p>STIR: 123456789</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        Buyurtmani rasmiylashtirganingizdan so'ng to'lov bo'yicha qo'shimcha ma'lumot beriladi.
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Buyurtma xulosasi */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Buyurtma xulosasi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Mahsulotlar:</span>
                  <span>120,000 so'm</span>
                </div>
                <div className="flex justify-between">
                  <span>Yetkazib berish:</span>
                  <span>5,000 so'm</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                  <span>Komissiya:</span>
                  <span>
                    {selectedMethod ? 
                      paymentMethods.find(m => m.id === selectedMethod)?.fee || "0%" : 
                      "0%"
                    }
                  </span>
                </div>
                
                <Separator />
                
                <div className="flex justify-between font-bold text-lg">
                  <span>Jami:</span>
                  <span>125,000 so'm</span>
                </div>

                <Button 
                  className="w-full" 
                  size="lg"
                  disabled={!selectedMethod}
                >
                  {selectedMethod ? "To'lovni amalga oshirish" : "To'lov usulini tanlang"}
                </Button>

                <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  <Shield className="w-4 h-4 inline mr-1" />
                  Barcha to'lovlar SSL shifrlash bilan himoyalangan
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}