import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Bot, User } from "lucide-react";
import BlogCard from "@/components/blog/blog-card";
import { formatDistanceToNow } from "date-fns";
import { uz } from "date-fns/locale";

export default function Blog() {
  const [match, params] = useRoute("/blog/:id");
  const blogId = params?.id;

  const { data: blogPosts, isLoading: postsLoading } = useQuery({
    queryKey: ["/api/blog"],
    enabled: !blogId, // Only fetch list when not viewing a specific post
  });

  const { data: blogPost, isLoading: postLoading } = useQuery({
    queryKey: ["/api/blog", blogId],
    enabled: !!blogId, // Only fetch specific post when blogId exists
  });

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

  // Single blog post view
  if (blogId) {
    if (postLoading) {
      return (
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-32 mb-8"></div>
              <div className="h-64 bg-gray-200 rounded-2xl mb-8"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="space-y-2">
                  {[...Array(10)].map((_, i) => (
                    <div key={i} className="h-4 bg-gray-200 rounded"></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (!blogPost) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Maqola topilmadi</h1>
            <Link href="/blog">
              <Button className="bg-uzbek-blue hover:bg-blue-700">
                Blogga qaytish
              </Button>
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back Button */}
          <Link href="/blog" data-testid="link-back-to-blog">
            <Button variant="ghost" className="mb-8">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Blogga qaytish
            </Button>
          </Link>

          <article>
            {/* Hero Image */}
            <div 
              className="h-64 md:h-96 bg-cover bg-center rounded-2xl mb-8"
              style={{ backgroundImage: `url(${blogPost.image})` }}
              data-testid="img-blog-hero"
            />

            {/* Article Header */}
            <header className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Badge className={getCategoryColor(blogPost.category)} data-testid="badge-blog-category">
                  {blogPost.category}
                </Badge>
                {blogPost.isAiGenerated && (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Bot className="h-3 w-3" />
                    AI yordamida yozilgan
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4" data-testid="text-blog-post-title">
                {blogPost.title}
              </h1>

              <div className="flex items-center gap-4 text-gray-500">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span data-testid="text-blog-post-date">
                    {formatDate(blogPost.createdAt)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>Bozorcha jamoasi</span>
                </div>
              </div>
            </header>

            {/* Article Content */}
            <div className="prose prose-lg max-w-none" data-testid="text-blog-post-content">
              {blogPost.content.split('\n').map((paragraph: string, index: number) => (
                <p key={index} className="mb-4 text-gray-700 leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Share Section */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Maqola foydali bo'ldimi?</h3>
                  <p className="text-gray-600">Do'stlaringiz bilan ulashing</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" data-testid="button-share-telegram">
                    Telegram
                  </Button>
                  <Button variant="outline" size="sm" data-testid="button-share-facebook">
                    Facebook
                  </Button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    );
  }

  // Blog list view
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4" data-testid="text-blog-page-title">
            Foydali maqolalar
          </h1>
          <p className="text-xl text-gray-600" data-testid="text-blog-page-subtitle">
            Sun'iy intellekt yordamida tayyorlangan qiziqarli ma'lumotlar
          </p>
        </div>

        {/* Featured Post */}
        {blogPosts && blogPosts.length > 0 && (
          <div className="mb-12">
            <Card className="overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-2">
                <div 
                  className="h-64 lg:h-full bg-cover bg-center"
                  style={{ backgroundImage: `url(${blogPosts[0].image})` }}
                />
                <CardContent className="p-8 flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-4">
                    <Badge className={getCategoryColor(blogPosts[0].category)}>
                      {blogPosts[0].category}
                    </Badge>
                    {blogPosts[0].isAiGenerated && (
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Bot className="h-3 w-3" />
                        AI yordamida yozilgan
                      </Badge>
                    )}
                  </div>
                  
                  <Link href={`/blog/${blogPosts[0].id}`} data-testid="link-featured-blog">
                    <h2 className="text-2xl font-bold text-gray-900 mb-3 hover:text-uzbek-blue transition-colors cursor-pointer">
                      {blogPosts[0].title}
                    </h2>
                  </Link>
                  
                  <p className="text-gray-600 mb-4 leading-relaxed">
                    {blogPosts[0].excerpt}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(blogPosts[0].createdAt)}</span>
                    </div>
                    <Link href={`/blog/${blogPosts[0].id}`}>
                      <Button variant="ghost" className="text-uzbek-blue hover:text-blue-700 p-0">
                        O'qish →
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </div>
            </Card>
          </div>
        )}

        {/* Blog Grid */}
        {postsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-2xl h-96 animate-pulse" />
            ))}
          </div>
        ) : blogPosts && blogPosts.length > 1 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.slice(1).map((post: any) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        ) : blogPosts && blogPosts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-6 flex items-center justify-center">
              <Bot className="h-12 w-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4" data-testid="text-no-blog-posts-title">
              Hali maqolalar mavjud emas
            </h2>
            <p className="text-gray-600 mb-8" data-testid="text-no-blog-posts-message">
              Tez orada qiziqarli maqolalar paydo bo'ladi. Kuting!
            </p>
            <Link href="/" data-testid="link-back-home">
              <Button className="bg-uzbek-blue hover:bg-blue-700">
                Bosh sahifaga qaytish
              </Button>
            </Link>
          </div>
        ) : null}

        {/* Load More */}
        {blogPosts && blogPosts.length > 6 && (
          <div className="text-center mt-12">
            <Button variant="outline" className="px-8 py-3" data-testid="button-load-more-blog">
              Ko'proq yuklash
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
