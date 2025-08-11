import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  Youtube, 
  ExternalLink, 
  AlertCircle, 
  Check,
  X
} from "lucide-react";

interface YouTubeEmbedProps {
  onVideoAdd?: (videoId: string, title: string) => void;
  existingVideos?: Array<{ id: string; title: string; }>;
  maxVideos?: number;
  className?: string;
}

export default function YouTubeEmbed({
  onVideoAdd,
  existingVideos = [],
  maxVideos = 3,
  className = ""
}: YouTubeEmbedProps) {
  const [videoUrl, setVideoUrl] = useState("");
  const [selectedVideos, setSelectedVideos] = useState<Array<{ id: string; title: string; }>>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Extract YouTube video ID from various URL formats
  const extractVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /^([a-zA-Z0-9_-]{11})$/ // Direct video ID
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    
    return null;
  };

  // Get video title from YouTube API (mock implementation)
  const getVideoTitle = async (videoId: string): Promise<string> => {
    try {
      // In a real implementation, you would use YouTube Data API
      // For now, we'll return a placeholder title
      return `Video ${videoId}`;
    } catch (error) {
      return `YouTube Video`;
    }
  };

  const handleAddVideo = async () => {
    if (!videoUrl.trim()) {
      setError("YouTube video URL yoki ID ni kiriting");
      return;
    }

    if (selectedVideos.length + existingVideos.length >= maxVideos) {
      setError(`Maksimal ${maxVideos} ta video qo'shish mumkin`);
      return;
    }

    const videoId = extractVideoId(videoUrl.trim());
    if (!videoId) {
      setError("Noto'g'ri YouTube URL yoki video ID");
      return;
    }

    // Check if video already exists
    if (selectedVideos.some(v => v.id === videoId) || existingVideos.some(v => v.id === videoId)) {
      setError("Bu video allaqachon qo'shilgan");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const title = await getVideoTitle(videoId);
      const newVideo = { id: videoId, title };
      
      setSelectedVideos(prev => [...prev, newVideo]);
      onVideoAdd?.(videoId, title);
      setVideoUrl("");
    } catch (err) {
      setError("Video ma'lumotlarini yuklashda xatolik");
    } finally {
      setIsLoading(false);
    }
  };

  const removeVideo = (videoId: string) => {
    setSelectedVideos(prev => prev.filter(v => v.id !== videoId));
  };

  const getEmbedUrl = (videoId: string) => {
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const getThumbnailUrl = (videoId: string) => {
    return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div>
        <Label>YouTube videolar</Label>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Mahsulot haqida YouTube video qo'shing (maksimal {maxVideos} ta)
        </p>
      </div>

      {/* Add Video Form */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="YouTube URL yoki video ID..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddVideo()}
              />
              <Button 
                onClick={handleAddVideo}
                disabled={isLoading || !videoUrl.trim()}
                className="flex items-center gap-2"
              >
                <Youtube className="w-4 h-4" />
                {isLoading ? "Yuklanmoqda..." : "Qo'shish"}
              </Button>
            </div>
            
            <div className="text-xs text-gray-500">
              Misol: https://www.youtube.com/watch?v=dQw4w9WgXcQ yoki dQw4w9WgXcQ
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
        </div>
      )}

      {/* Selected Videos */}
      {selectedVideos.length > 0 && (
        <div className="space-y-3">
          <Label>Tanlangan videolar ({selectedVideos.length})</Label>
          <div className="grid gap-4">
            {selectedVideos.map((video) => (
              <Card key={video.id} className="relative">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="relative w-32 h-20 bg-gray-100 dark:bg-gray-800 rounded overflow-hidden">
                      <img
                        src={getThumbnailUrl(video.id)}
                        alt={video.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Play className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    
                    <div className="flex-1 space-y-2">
                      <h4 className="font-medium text-sm">{video.title}</h4>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          <Youtube className="w-3 h-3 mr-1" />
                          {video.id}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(`https://www.youtube.com/watch?v=${video.id}`, '_blank')}
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Ko'rish
                        </Button>
                      </div>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeVideo(video.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Existing Videos */}
      {existingVideos.length > 0 && (
        <div className="space-y-3">
          <Label>Mavjud videolar ({existingVideos.length})</Label>
          <div className="grid gap-4">
            {existingVideos.map((video) => (
              <Card key={video.id}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="relative w-32 h-20 bg-gray-100 dark:bg-gray-800 rounded overflow-hidden">
                      <img
                        src={getThumbnailUrl(video.id)}
                        alt={video.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Play className="w-6 h-6 text-white" />
                      </div>
                      <Badge className="absolute top-1 right-1 bg-green-600">
                        <Check className="w-3 h-3" />
                      </Badge>
                    </div>
                    
                    <div className="flex-1 space-y-2">
                      <h4 className="font-medium text-sm">{video.title}</h4>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          <Youtube className="w-3 h-3 mr-1" />
                          {video.id}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(`https://www.youtube.com/watch?v=${video.id}`, '_blank')}
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Ko'rish
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
        <span>
          Jami: {selectedVideos.length + existingVideos.length} / {maxVideos} video
        </span>
        {selectedVideos.length > 0 && (
          <span className="text-green-600">
            {selectedVideos.length} yangi video qo'shildi
          </span>
        )}
      </div>
    </div>
  );
}