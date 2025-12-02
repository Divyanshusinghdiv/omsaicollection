import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import Footer from "@/components/footer";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import WhatsAppButton from "@/components/whatsapp-button";
import ProductCard from "@/components/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Tag } from "lucide-react";
import { Link } from "wouter";
import type { Product } from "@shared/schema";

export default function Offers() {
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  // Filter products that have discounts (original_price > price) from all categories
  const offersProducts = products?.filter(product => 
    product.originalPrice && Number(product.originalPrice) > Number(product.price)
  ).slice(0, 20) || [];

  return (
    <div className="min-h-screen bg-light-grey">
      <Header />
      
      {/* Page Header */}
      <section className="py-8 bg-gradient-to-r from-red-500 to-red-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/">
              <button className="flex items-center gap-2 text-red-100 hover:text-white transition-colors">
                <ArrowLeft className="h-5 w-5" />
                Back to Home
              </button>
            </Link>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <Tag className="h-8 w-8" />
            <h1 className="text-3xl md:text-4xl font-bold font-['Poppins']">
              Special Offers
            </h1>
          </div>
          <p className="text-red-100 text-lg">
            Exclusive deals and discounts on premium traditional wear from all categories
          </p>
          <div className="mt-4 flex items-center gap-6 text-sm">
            <span className="bg-white/20 px-3 py-1 rounded-full">Up to 50% OFF</span>
            <span className="bg-white/20 px-3 py-1 rounded-full">Limited Time</span>
            <span className="bg-white/20 px-3 py-1 rounded-full">All Categories</span>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {isLoading
              ? Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-lg shadow-sm">
                    <Skeleton className="w-full h-48 md:h-64 rounded-t-lg" />
                    <div className="p-4 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-4 w-1/3" />
                    </div>
                  </div>
                ))
              : offersProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
          </div>
          
          {!isLoading && offersProducts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No offers available at the moment.</p>
              <p className="text-gray-400 text-sm mt-2">Check back soon for exciting deals!</p>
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