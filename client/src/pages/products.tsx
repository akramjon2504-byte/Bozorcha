import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Grid, List, X } from "lucide-react";
import ProductCard from "@/components/product/product-card";

export default function Products() {
  const [location] = useLocation();
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  
  const [searchQuery, setSearchQuery] = useState(urlParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(urlParams.get('category') || '');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: products, isLoading } = useQuery({
    queryKey: ["/api/products", selectedCategory, searchQuery],
    enabled: true,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would update the URL and trigger a new query
    window.history.pushState({}, '', `/products?search=${encodeURIComponent(searchQuery)}&category=${selectedCategory}`);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    window.history.pushState({}, '', '/products');
  };

  const filteredProducts = products || [];
  const hasFilters = searchQuery || selectedCategory;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-products-page-title">
            Barcha mahsulotlar
          </h1>
          <p className="text-lg text-gray-600" data-testid="text-products-page-subtitle">
            Mahalliy ishlab chiqaruvchilardan eng yaxshi mahsulotlarni toping
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Mahsulotlarni qidiring..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-product-search"
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                </div>
              </div>
              
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full md:w-48" data-testid="select-category">
                  <SelectValue placeholder="Kategoriya tanlang" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Barcha kategoriyalar</SelectItem>
                  {Array.isArray(categories) ? categories.map((category: any) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  )) : null}
                </SelectContent>
              </Select>
              
              <Button type="submit" className="bg-uzbek-blue hover:bg-blue-700" data-testid="button-search">
                <Search className="h-4 w-4 mr-2" />
                Qidirish
              </Button>
            </div>
          </form>

          {/* Active Filters */}
          {hasFilters && (
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm text-gray-600">Faol filtrlar:</span>
              {searchQuery && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Qidiruv: "{searchQuery}"
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-transparent"
                    onClick={() => setSearchQuery('')}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
              {selectedCategory && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Kategoriya: {Array.isArray(categories) ? categories.find((c: any) => c.id === selectedCategory)?.name : ''}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-transparent"
                    onClick={() => setSelectedCategory('')}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-cultural-red hover:text-red-700"
                data-testid="button-clear-filters"
              >
                Barchasini tozalash
              </Button>
            </div>
          )}

          {/* Sort and View Options */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48" data-testid="select-sort">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Eng yangi</SelectItem>
                  <SelectItem value="price-low">Narxi arzon</SelectItem>
                  <SelectItem value="price-high">Narxi qimmat</SelectItem>
                  <SelectItem value="rating">Reytingi yuqori</SelectItem>
                  <SelectItem value="popular">Mashhur</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                data-testid="button-grid-view"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                data-testid="button-list-view"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600" data-testid="text-results-count">
            {isLoading ? 'Yuklanmoqda...' : `${Array.isArray(filteredProducts) ? filteredProducts.length : 0} ta mahsulot topildi`}
          </p>
        </div>

        {/* Products Grid/List */}
        {isLoading ? (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-2xl h-96 animate-pulse" />
            ))}
          </div>
        ) : Array.isArray(filteredProducts) && filteredProducts.length > 0 ? (
          <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
            {filteredProducts.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Search className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2" data-testid="text-no-results-title">
                Hech narsa topilmadi
              </h3>
              <p className="text-gray-600 mb-4" data-testid="text-no-results-message">
                Qidiruv shartlaringizga mos mahsulot topilmadi. Boshqa so'zlar bilan qidirib ko'ring.
              </p>
              <Button onClick={clearFilters} className="bg-uzbek-blue hover:bg-blue-700" data-testid="button-clear-search">
                Filtrlarni tozalash
              </Button>
            </div>
          </div>
        )}

        {/* Load More */}
        {Array.isArray(filteredProducts) && filteredProducts.length > 0 && (
          <div className="text-center mt-12">
            <Button variant="outline" className="px-8 py-3" data-testid="button-load-more">
              Ko'proq yuklash
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
