import { useQuery } from "@tanstack/react-query";
import { useParams, useSearch } from "wouter";
import Header from "@/components/header";
import ProductCard from "@/components/product-card";
import Footer from "@/components/footer";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import WhatsAppButton from "@/components/whatsapp-button";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Filter } from "lucide-react";
import type { Product } from "@shared/schema";
import { CATEGORIES } from "@/lib/constants";

export default function Category() {
  const params = useParams();
  const search = useSearch();
  const categoryId = params.categoryId;
  const searchQuery = new URLSearchParams(search).get("search");

  const category = CATEGORIES.find(c => c.id === categoryId);
  const categoryName = category?.name || "All Products";

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: categoryId === "all" ? ["/api/products"] : [`/api/products?categoryId=${categoryId}`],
  });

  const filteredProducts = products?.filter(product => {
    if (!searchQuery) return true;
    return product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           product.description?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-light-grey">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-dark-slate font-['Poppins'] mb-2">
              {searchQuery ? `Search results for "${searchQuery}"` : categoryName}
            </h1>
            <p className="text-gray-600">
              {filteredProducts?.length || 0} products found
            </p>
          </div>

          {/* Filters and Sort */}
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            
            <Select defaultValue="newest">
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {isLoading
            ? Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-sm">
                  <Skeleton className="w-full h-48 md:h-64 rounded-t-lg" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                </div>
              ))
            : filteredProducts?.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>

        {/* Empty State */}
        {!isLoading && (!filteredProducts || filteredProducts.length === 0) && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">👔</div>
            <h3 className="text-xl font-semibold text-dark-slate mb-2">
              No products found
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery 
                ? "Try adjusting your search terms or browse our categories"
                : "This category doesn't have any products yet"
              }
            </p>
            <Button asChild>
              <a href="/">Back to Home</a>
            </Button>
          </div>
        )}
      </div>

      <Footer />
      <MobileBottomNav />
      <WhatsAppButton />
    </div>
  );
}
