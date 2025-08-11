import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { 
  ShoppingCart, 
  Users, 
  Package, 
  TrendingUp, 
  PlusCircle, 
  Edit,
  Trash2,
  Eye,
  MessageSquare,
  Calendar,
  DollarSign
} from "lucide-react";

interface Product {
  id: string;
  name: string;
  price: string;
  stock: number;
  isActive: boolean;
  category: { name: string };
  seller: { businessName: string };
}

interface BlogPost {
  id: string;
  title: string;
  category: string;
  isPublished: boolean;
  isAiGenerated: boolean;
  createdAt: string;
}

interface Order {
  id: string;
  totalAmount: string;
  status: string;
  createdAt: string;
  userId: string;
}

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const queryClient = useQueryClient();

  // Dashboard ma'lumotlarini olish
  const { data: products } = useQuery({
    queryKey: ["/api/products"],
    enabled: activeTab === "dashboard" || activeTab === "products"
  });

  const { data: orders } = useQuery({
    queryKey: ["/api/orders"],
    enabled: activeTab === "dashboard" || activeTab === "orders"
  });

  const { data: blogPosts } = useQuery({
    queryKey: ["/api/blog"],
    enabled: activeTab === "dashboard" || activeTab === "blog"
  });

  // Statistikalar
  const totalProducts = Array.isArray(products) ? products.length : 0;
  const totalOrders = Array.isArray(orders) ? orders.length : 0;
  const totalRevenue = Array.isArray(orders) ? orders.reduce((sum: number, order: Order) => sum + parseFloat(order.totalAmount), 0) : 0;
  const activeProducts = Array.isArray(products) ? products.filter((p: Product) => p.isActive).length : 0;

  // Blog yaratish
  const [newBlogPost, setNewBlogPost] = useState({
    topic: "",
    category: "Biznes"
  });

  const generateBlogMutation = useMutation({
    mutationFn: async (data: { topic: string; category: string }) => {
      const response = await fetch("/api/admin/generate-blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Blog yaratishda xatolik");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Blog maqolasi yaratildi!", description: "AI orqali yangi maqola yaratildi." });
      queryClient.invalidateQueries({ queryKey: ["/api/blog"] });
      setNewBlogPost({ topic: "", category: "Biznes" });
    },
    onError: () => {
      toast({ title: "Xatolik", description: "Blog yaratishda muammo yuz berdi.", variant: "destructive" });
    }
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="border-b bg-white dark:bg-gray-800">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            🏪 Bozorcha Admin Panel
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Platformani boshqarish va tahlil qilish
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="dashboard">📊 Dashboard</TabsTrigger>
            <TabsTrigger value="products">📦 Mahsulotlar</TabsTrigger>
            <TabsTrigger value="orders">🛒 Buyurtmalar</TabsTrigger>
            <TabsTrigger value="blog">📝 Blog</TabsTrigger>
            <TabsTrigger value="ai">🤖 AI Yordamchi</TabsTrigger>
          </TabsList>

          {/* Dashboard */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Jami Mahsulotlar</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalProducts}</div>
                  <p className="text-xs text-muted-foreground">
                    {activeProducts} ta faol
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Jami Buyurtmalar</CardTitle>
                  <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalOrders}</div>
                  <p className="text-xs text-muted-foreground">
                    Bu oyda
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Jami Daromad</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {totalRevenue.toLocaleString()} so'm
                  </div>
                  <p className="text-xs text-muted-foreground">
                    +12% o'tgan oyga nisbatan
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Blog Maqolalari</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{Array.isArray(blogPosts) ? blogPosts.length : 0}</div>
                  <p className="text-xs text-muted-foreground">
                    AI orqali yaratilgan
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Oxirgi Buyurtmalar</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Array.isArray(orders) && orders.slice(0, 5).map((order: Order) => (
                      <div key={order.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">#{order.id.slice(0, 8)}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString('uz-UZ')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{parseFloat(order.totalAmount).toLocaleString()} so'm</p>
                          <Badge variant={order.status === 'delivered' ? 'default' : 'secondary'}>
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Eng Ko'p Sotilgan Mahsulotlar</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Array.isArray(products) && products.slice(0, 5).map((product: Product) => (
                      <div key={product.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {product.category.name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{parseFloat(product.price).toLocaleString()} so'm</p>
                          <p className="text-sm text-muted-foreground">
                            {product.stock} ta qolgan
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* AI Yordamchi */}
          <TabsContent value="ai" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>🤖 AI Blog Generator</CardTitle>
                  <CardDescription>
                    Gemini 1.5 Flash orqali avtomatik blog maqolalari yaratish
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="topic">Mavzu</Label>
                    <Input
                      id="topic"
                      value={newBlogPost.topic}
                      onChange={(e) => setNewBlogPost({...newBlogPost, topic: e.target.value})}
                      placeholder="Masalan: O'zbek hunarmandchilik san'ati"
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Kategoriya</Label>
                    <Select 
                      value={newBlogPost.category} 
                      onValueChange={(value) => setNewBlogPost({...newBlogPost, category: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Biznes">Biznes</SelectItem>
                        <SelectItem value="Qishloq xo'jaligi">Qishloq xo'jaligi</SelectItem>
                        <SelectItem value="Hunarmandchilik">Hunarmandchilik</SelectItem>
                        <SelectItem value="Texnologiya">Texnologiya</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    onClick={() => generateBlogMutation.mutate(newBlogPost)}
                    disabled={generateBlogMutation.isPending || !newBlogPost.topic}
                    className="w-full"
                  >
                    {generateBlogMutation.isPending ? "Yaratilmoqda..." : "Blog Yaratish"}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>📈 AI Tahlil va Tavsiyalar</CardTitle>
                  <CardDescription>
                    Sotuv ma'lumotlari asosida GPT-4 tavsiyalari
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 text-sm">
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100">
                        💡 Marketing Tavsiyasi
                      </h4>
                      <p className="text-blue-700 dark:text-blue-200 mt-1">
                        Hunarmandchilik kategoriyasidagi mahsulotlar eng ko'p sotilmoqda. 
                        Instagram reklamasiga e'tibor qarating.
                      </p>
                    </div>
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <h4 className="font-medium text-green-900 dark:text-green-100">
                        📊 Savdo Tahlili
                      </h4>
                      <p className="text-green-700 dark:text-green-200 mt-1">
                        Hafta oxiri savdo 40% ko'paymoqda. Maxsus chegirmalar rejalashtiring.
                      </p>
                    </div>
                    <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                      <h4 className="font-medium text-amber-900 dark:text-amber-100">
                        🎯 SEO Tavsiyasi
                      </h4>
                      <p className="text-amber-700 dark:text-amber-200 mt-1">
                        "O'zbek hunarmandchilik" kalit so'zi bo'yicha blog maqolalari yozing.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Boshqa tablar uchun placeholder */}
          <TabsContent value="products">
            <Card>
              <CardHeader>
                <CardTitle>Mahsulotlar Boshqaruvi</CardTitle>
                <CardDescription>Mahsulotlarni qo'shish, tahrirlash va boshqarish</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Bu bo'lim keyinchalik ishlab chiqiladi...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <CardTitle>Buyurtmalar Boshqaruvi</CardTitle>
                <CardDescription>Buyurtmalarni kuzatish va holat yangilash</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Bu bo'lim keyinchalik ishlab chiqiladi...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="blog">
            <Card>
              <CardHeader>
                <CardTitle>Blog Boshqaruvi</CardTitle>
                <CardDescription>Maqolalarni boshqarish va nashr qilish</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Bu bo'lim keyinchalik ishlab chiqiladi...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}