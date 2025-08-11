import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bot, Calendar } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { uz } from "date-fns/locale";

interface BlogCardProps {
  post: {
    id: string;
    title: string;
    excerpt: string;
    category: string;
    image: string;
    isAiGenerated: boolean;
    createdAt: string;
  };
}

export default function BlogCard({ post }: BlogCardProps) {
  const getCategoryColor = (category: string) => {
    const colorMap: Record<string, string> = {
      'Qishloq xo\'jaligi': 'bg-uzbek-green/10 text-uzbek-green',
      'Hunarmandchilik': 'bg-uzbek-amber/10 text-uzbek-amber',
      'Oshpazlik': 'bg-cultural-red/10 text-cultural-red',
      'Tabiiy mahsulotlar': 'bg-uzbek-green/10 text-uzbek-green',
      default: 'bg-gray-100 text-gray-600'
    };

    return colorMap[category] || colorMap.default;
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return formatDistanceToNow(date, { 
        addSuffix: true, 
        locale: uz 
      });
    } catch {
      return '1 kun oldin';
    }
  };

  return (
    <Card className="bg-white hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100" data-testid={`card-blog-${post.id}`}>
      <div 
        className="h-48 bg-cover bg-center"
        style={{ backgroundImage: `url(${post.image})` }}
      />
      <CardContent className="p-6">
        <div className="flex items-center space-x-2 text-sm text-gray-500 mb-3">
          {post.isAiGenerated && (
            <>
              <Bot className="h-4 w-4 text-uzbek-blue" />
              <span>AI yordamida yozilgan</span>
              <span>•</span>
            </>
          )}
          <Calendar className="h-4 w-4" />
          <span data-testid={`text-date-${post.id}`}>
            {formatDate(post.createdAt)}
          </span>
        </div>
        
        <Link href={`/blog/${post.id}`} data-testid={`link-blog-${post.id}`}>
          <h3 className="text-xl font-semibold text-gray-900 mb-3 hover:text-uzbek-blue transition-colors cursor-pointer" data-testid={`text-blog-title-${post.id}`}>
            {post.title}
          </h3>
        </Link>
        
        <p className="text-gray-600 mb-4" data-testid={`text-blog-excerpt-${post.id}`}>
          {post.excerpt}
        </p>
        
        <div className="flex items-center justify-between">
          <Badge className={getCategoryColor(post.category)} data-testid={`badge-category-${post.id}`}>
            {post.category}
          </Badge>
          <Link href={`/blog/${post.id}`} data-testid={`button-read-blog-${post.id}`}>
            <Button variant="ghost" className="text-uzbek-blue hover:text-blue-700 font-semibold p-0">
              O'qish
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
