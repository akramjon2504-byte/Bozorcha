import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  Lock, 
  Eye, 
  EyeOff, 
  Key, 
  Smartphone,
  CheckCircle,
  AlertTriangle,
  Clock,
  Globe,
  Activity
} from "lucide-react";

interface SecurityEvent {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  location: string;
  device: string;
  status: "success" | "warning" | "failed";
}

export default function SecurityPage() {
  const [showPasswords, setShowPasswords] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [notifications, setNotifications] = useState({
    loginAlerts: true,
    orderUpdates: true,
    passwordChanges: true,
    suspiciousActivity: true
  });

  const securityEvents: SecurityEvent[] = [
    {
      id: "1",
      type: "login",
      description: "Tizimga muvaffaqiyatli kirish",
      timestamp: "2025-01-11 17:30:00",
      location: "Toshkent, O'zbekiston",
      device: "Chrome - Windows",
      status: "success"
    },
    {
      id: "2", 
      type: "password_change",
      description: "Parol o'zgartirildi",
      timestamp: "2025-01-10 14:22:00",
      location: "Toshkent, O'zbekiston", 
      device: "Firefox - Android",
      status: "success"
    },
    {
      id: "3",
      type: "failed_login",
      description: "Noto'g'ri parol bilan kirish urinishi",
      timestamp: "2025-01-09 09:15:00",
      location: "Noma'lum joylashuv",
      device: "Safari - iPhone",
      status: "warning"
    }
  ];

  const getEventIcon = (type: string) => {
    switch (type) {
      case "login": return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "password_change": return <Key className="w-4 h-4 text-blue-600" />;
      case "failed_login": return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success": return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-200";
      case "warning": return "bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-200";
      case "failed": return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-200";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Shield className="w-6 h-6" />
            Xavfsizlik Sozlamalari
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Hisobingizni himoya qilish va xavfsizlik sozlamalarini boshqarish
          </p>
        </div>

        <Tabs defaultValue="password" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="password">🔐 Parol</TabsTrigger>
            <TabsTrigger value="two-factor">📱 2FA</TabsTrigger>
            <TabsTrigger value="activity">📊 Faollik</TabsTrigger>
            <TabsTrigger value="notifications">🔔 Bildirishnomalar</TabsTrigger>
          </TabsList>

          {/* Parol sozlamalari */}
          <TabsContent value="password" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="w-5 h-5" />
                    Parolni o'zgartirish
                  </CardTitle>
                  <CardDescription>
                    Xavfsizligingiz uchun muntazam ravishda parolni o'zgartiring
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="current-password">Joriy parol</Label>
                    <div className="relative">
                      <Input
                        id="current-password"
                        type={showPasswords ? "text" : "password"}
                        className="pr-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowPasswords(!showPasswords)}
                      >
                        {showPasswords ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="new-password">Yangi parol</Label>
                    <Input
                      id="new-password"
                      type={showPasswords ? "text" : "password"}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="confirm-password">Yangi parolni tasdiqlang</Label>
                    <Input
                      id="confirm-password"
                      type={showPasswords ? "text" : "password"}
                    />
                  </div>

                  <Button className="w-full">
                    Parolni o'zgartirish
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Parol kuchi</CardTitle>
                  <CardDescription>
                    Joriy parolingizning xavfsizlik darajasi
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Parol kuchi:</span>
                      <span className="font-medium text-green-600">Kuchli</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full w-4/5"></div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Kamida 8 ta belgi</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Katta va kichik harflar</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Raqamlar mavjud</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>Maxsus belgilar qo'shing</span>
                    </div>
                  </div>

                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      💡 Tavsiya: Parolda maxsus belgilar (!@#$) ishlatishni tavsiya qilamiz.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 2FA sozlamalari */}
          <TabsContent value="two-factor" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5" />
                  Ikki bosqichli tekshirish (2FA)
                </CardTitle>
                <CardDescription>
                  Hisobingizga qo'shimcha xavfsizlik qatlami qo'shing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">2FA holati</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {twoFactorEnabled ? "Faol" : "Nofaol"}
                    </p>
                  </div>
                  <Switch
                    checked={twoFactorEnabled}
                    onCheckedChange={setTwoFactorEnabled}
                  />
                </div>

                {!twoFactorEnabled ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                      <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
                        <AlertTriangle className="w-4 h-4" />
                        <span className="font-medium">2FA o'rnatilmagan</span>
                      </div>
                      <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
                        Hisobingizni himoya qilish uchun ikki bosqichli tekshirishni yoqing.
                      </p>
                    </div>
                    
                    <Button className="w-full">
                      2FA sozlash
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                        <CheckCircle className="w-4 h-4" />
                        <span className="font-medium">2FA faol</span>
                      </div>
                      <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                        Hisobingiz ikki bosqichli tekshirish bilan himoyalangan.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <Button variant="outline">
                        Backup kodlar
                      </Button>
                      <Button variant="outline">
                        2FA o'chirish
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Faollik tarixi */}
          <TabsContent value="activity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Oxirgi faollik
                </CardTitle>
                <CardDescription>
                  Hisobingizdagi oxirgi harakatlar tarixi
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {securityEvents.map((event) => (
                    <div key={event.id} className="flex items-start gap-3 p-3 border rounded-lg">
                      <div className="mt-1">
                        {getEventIcon(event.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-medium text-sm">{event.description}</h3>
                          <Badge className={getStatusColor(event.status)}>
                            {event.status}
                          </Badge>
                        </div>
                        
                        <div className="mt-1 text-xs text-gray-600 dark:text-gray-300 space-y-1">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{event.timestamp}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Globe className="w-3 h-3" />
                            <span>{event.location}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Smartphone className="w-3 h-3" />
                            <span>{event.device}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bildirishnoma sozlamalari */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Xavfsizlik bildirishnomalari</CardTitle>
                <CardDescription>
                  Xavfsizlik hodisalari haqida qanday bildirishnomalar olishni tanlang
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(notifications).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <h3 className="font-medium">
                        {key === "loginAlerts" && "Kirish haqida ogohlantirishlar"}
                        {key === "orderUpdates" && "Buyurtma yangiliklari"}
                        {key === "passwordChanges" && "Parol o'zgarishlari"}
                        {key === "suspiciousActivity" && "Shubhali faollik"}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {key === "loginAlerts" && "Yangi qurilmadan kirish haqida xabar berish"}
                        {key === "orderUpdates" && "Buyurtma holati o'zgarganda xabar berish"}
                        {key === "passwordChanges" && "Parol o'zgarganda xabar berish"}
                        {key === "suspiciousActivity" && "Shubhali harakatlar haqida ogohlantirishlar"}
                      </p>
                    </div>
                    <Switch
                      checked={value}
                      onCheckedChange={(checked) =>
                        setNotifications({ ...notifications, [key]: checked })
                      }
                    />
                  </div>
                ))}

                <Button className="w-full">
                  Sozlamalarni saqlash
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}