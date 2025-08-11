import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Upload, 
  X, 
  Image as ImageIcon, 
  FileImage,
  AlertCircle,
  Check
} from "lucide-react";

interface ImageUploadProps {
  onImagesChange: (images: File[]) => void;
  maxImages?: number;
  existingImages?: string[];
  className?: string;
}

export default function ImageUpload({
  onImagesChange,
  maxImages = 5,
  existingImages = [],
  className = ""
}: ImageUploadProps) {
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (files: FileList | null) => {
    if (!files) return;

    const newFiles = Array.from(files);
    const totalImages = selectedImages.length + existingImages.length + newFiles.length;

    if (totalImages > maxImages) {
      setError(`Maksimal ${maxImages} ta rasm yuklash mumkin`);
      return;
    }

    // Check file types and sizes
    const validFiles = newFiles.filter(file => {
      const isValidType = file.type.startsWith('image/');
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB
      
      if (!isValidType) {
        setError(`${file.name} rasm fayli emas`);
        return false;
      }
      
      if (!isValidSize) {
        setError(`${file.name} juda katta (maksimal 5MB)`);
        return false;
      }
      
      return true;
    });

    if (validFiles.length > 0) {
      const updatedImages = [...selectedImages, ...validFiles];
      setSelectedImages(updatedImages);
      onImagesChange(updatedImages);
      setError("");
    }
  };

  const removeImage = (index: number) => {
    const updatedImages = selectedImages.filter((_, i) => i !== index);
    setSelectedImages(updatedImages);
    onImagesChange(updatedImages);
    setError("");
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    handleImageSelect(files);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div>
        <Label>Rasmlar yuklash</Label>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Maksimal {maxImages} ta rasm, har biri 5MB dan oshmasligi kerak
        </p>
      </div>

      {/* Upload Area */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
          ${dragActive 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
          }
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleImageSelect(e.target.files)}
          className="hidden"
        />
        
        <div className="space-y-2">
          <Upload className="w-8 h-8 mx-auto text-gray-400" />
          <div>
            <p className="text-sm font-medium">Rasmlarni yuklash uchun bosing yoki sudrab olib keling</p>
            <p className="text-xs text-gray-500">PNG, JPG, GIF - Maksimal 5MB</p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
        </div>
      )}

      {/* Selected Images Preview */}
      {selectedImages.length > 0 && (
        <div className="space-y-2">
          <Label>Tanlangan rasmlar ({selectedImages.length})</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {selectedImages.map((file, index) => (
              <Card key={index} className="relative">
                <CardContent className="p-2">
                  <div className="relative aspect-square">
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-full object-cover rounded"
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 w-6 h-6 p-0 rounded-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeImage(index);
                      }}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="mt-2">
                    <p className="text-xs truncate">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(1)} MB
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Existing Images */}
      {existingImages.length > 0 && (
        <div className="space-y-2">
          <Label>Mavjud rasmlar ({existingImages.length})</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {existingImages.map((imageUrl, index) => (
              <Card key={index}>
                <CardContent className="p-2">
                  <div className="relative aspect-square">
                    <img
                      src={imageUrl}
                      alt={`Existing ${index + 1}`}
                      className="w-full h-full object-cover rounded"
                    />
                    <Badge className="absolute top-1 right-1 bg-green-600">
                      <Check className="w-3 h-3" />
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Upload Summary */}
      <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
        <span>
          Jami: {selectedImages.length + existingImages.length} / {maxImages} rasm
        </span>
        {selectedImages.length > 0 && (
          <span className="text-green-600">
            {selectedImages.length} yangi rasm tanlandi
          </span>
        )}
      </div>
    </div>
  );
}