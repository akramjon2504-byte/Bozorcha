import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertProductSchema, type InsertProduct } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import ImageUpload from "@/components/media/image-upload";
import YouTubeEmbed from "@/components/media/youtube-embed";
import { Package, DollarSign, FileText, Image, Video } from "lucide-react";
import applePng from "@assets/image_1754935086091.png";

interface ProductFormProps {
  onSubmit: (data: any) => void;
  isLoading?: boolean;
  initialData?: any;
}

export default function ProductForm({ onSubmit, isLoading = false, initialData }: ProductFormProps) {
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [selectedVideos, setSelectedVideos] = useState<Array<{ id: string; title: string; }>>([]);

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const form = useForm({
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      price: initialData?.price || "",
      categoryId: initialData?.categoryId || "",
      sellerId: initialData?.sellerId || "",
      stock: initialData?.stock || 1,
      ...initialData
    }
  });

  const handleSubmit = (data: any) => {
    onSubmit({
      ...data,
      images: selectedImages,
      videos: selectedVideos
    });
  };

  const handleVideoAdd = (videoId: string, title: string) => {
    setSelectedVideos(prev => [...prev, { id: videoId, title }]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Mahsulot ma'lumotlari
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mahsulot nomi</FormLabel>
                      <FormControl>
                        <Input placeholder="Mahsulot nomini kiriting..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kategoriya</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Kategoriyani tanlang" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Array.isArray(categories) && categories.map((category: any) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Narx (so'm)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="0" 
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="stock"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Zaxira miqdori</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="1" 
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tavsif</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Mahsulot haqida batafsil ma'lumot..." 
                        rows={4}
                        value={field.value || ""}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Sample Image Display */}
              <div className="space-y-4">
                <Label className="flex items-center gap-2">
                  <Image className="w-4 h-4" />
                  Namuna rasm
                </Label>
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <img 
                    src={applePng} 
                    alt="Namuna olma rasmi" 
                    className="w-48 h-48 object-cover rounded-lg mx-auto"
                  />
                  <p className="text-center text-sm text-gray-600 dark:text-gray-300 mt-2">
                    Sifatli olma rasmi namunasi
                  </p>
                </div>
              </div>

              {/* Image Upload Component */}
              <ImageUpload
                onImagesChange={setSelectedImages}
                maxImages={5}
                existingImages={initialData?.images ? initialData.images : []}
              />

              {/* YouTube Video Component */}
              <YouTubeEmbed
                onVideoAdd={handleVideoAdd}
                maxVideos={3}
              />

              <div className="flex gap-4 pt-6">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? "Saqlanmoqda..." : "Mahsulotni saqlash"}
                </Button>
                <Button type="button" variant="outline">
                  Bekor qilish
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}