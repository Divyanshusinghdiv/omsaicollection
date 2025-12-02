import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import Footer from "@/components/footer";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import WhatsAppButton from "@/components/whatsapp-button";
import ProductCard from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import type { Product } from "@shared/schema";

export default function NewArrivals() {
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  // Filter products to show new arrivals from all categories
  const newArrivals = products?.slice(0, 16) || [];

  return (
    <div className="min-h-screen bg-light-grey">
      <Header />
      
      {/* Page Header */}
      <section className="py-8 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/">
              <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors">
                <ArrowLeft className="h-5 w-5" />
                Back to Home
              </button>
            </Link>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-dark-text font-['Poppins']">
            New Arrivals
          </h1>
          <p className="text-gray-600 mt-2">
            Discover our latest collection of traditional and modern menswear from all categories
          </p>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {isLoading
              ? Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-lg shadow-sm">
                    <Skeleton className="w-full h-48 md:h-64 rounded-t-lg" />
                    <div className="p-4 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-4 w-1/3" />
                    </div>
                  </div>
                ))
              : newArrivals.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
          </div>
          
          {!isLoading && newArrivals.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No new arrivals found.</p>
            </div>
          )}
        </div>
      </section>

      <Footer />
      <MobileBottomNav />
      <WhatsAppButton />
    </div>
  );
}