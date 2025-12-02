import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Header from "@/components/header";
import HeroBanner from "@/components/hero-banner";

import ProductCard from "@/components/product-card";
import Footer from "@/components/footer";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import WhatsAppButton from "@/components/whatsapp-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";
import type { Product, Banner } from "@shared/schema";

export default function Home() {
  const { data: featuredProducts, isLoading: loadingFeatured } = useQuery<Product[]>({
    queryKey: ["/api/products/featured"],
  });

  const { data: trendingProducts, isLoading: loadingTrending } = useQuery<Product[]>({
    queryKey: ["/api/products/trending"],
  });

  const { data: banners } = useQuery<Banner[]>({
    queryKey: ["/api/banners"],
  });

  // Filter active banners and sort by order
  const activeBanners = banners?.filter(b => b.isActive).sort((a, b) => (a.order || 0) - (b.order || 0)) || [];

  return (
    <div className="min-h-screen bg-light-grey">
      <Header />
      <HeroBanner />
      {/* Shop by Category */}
      <section className="py-12" style={{backgroundColor: 'hsl(55, 100%, 98%)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-text text-center mb-8 font-['Poppins']">
            Shop by Category
          </h2>
          <div className="flex justify-center items-center gap-8 md:gap-12 flex-wrap">
            {/* Sherwani Category */}
            <Link href="/category/all?search=sherwani">
              <div className="flex flex-col items-center group cursor-pointer">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden mb-3 border-4 border-transparent group-hover:border-yellow-400 transition-colors">
                <img 
                  src={`/products/${encodeURIComponent("Wedding #rajputana #sherwani #post #wedding #dress (1).jpg")}`}
                  alt="Sherwani"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="text-sm md:text-base font-semibold text-gray-800 text-center group-hover:text-red-600 transition-colors">Sherwani</h3>
              </div>
            </Link>

            {/* Kurtas Category */}
            <Link href="/category/all?search=kurta">
              <div className="flex flex-col items-center group cursor-pointer">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden mb-3 border-4 border-transparent group-hover:border-yellow-400 transition-colors">
                <img 
                  src={`/products/${encodeURIComponent("Banna sha 🙏🛍️ #rajputna #collection.jpg")}`}
                  alt="Kurtas"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="text-sm md:text-base font-semibold text-gray-800 text-center group-hover:text-red-600 transition-colors">Kurtas</h3>
              </div>
            </Link>

            {/* Shirts Category */}
            <Link href="/category/all?search=shirt">
              <div className="flex flex-col items-center group cursor-pointer">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden mb-3 border-4 border-transparent group-hover:border-yellow-400 transition-colors">
                <img 
                  src="/products/Bush Coats colour available.jpg"
                  alt="Shirts"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="text-sm md:text-base font-semibold text-gray-800 text-center group-hover:text-red-600 transition-colors">Shirts</h3>
              </div>
            </Link>

            {/* Pants Category */}
            <Link href="/category/all?search=pant">
              <div className="flex flex-col items-center group cursor-pointer">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden mb-3 border-4 border-transparent group-hover:border-yellow-400 transition-colors">
                <img 
                  src={`/products/${encodeURIComponent("DOUBLE -Breasted new Arrivals .#nagode #satna #madhyapradesh #rajputana.jpg")}`}
                  alt="Pants"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="text-sm md:text-base font-semibold text-gray-800 text-center group-hover:text-red-600 transition-colors">Pants</h3>
              </div>
            </Link>

            {/* Accessories Category */}
            <Link href="/category/all?search=accessories">
              <div className="flex flex-col items-center group cursor-pointer">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden mb-3 border-4 border-transparent group-hover:border-yellow-400 transition-colors">
                <img 
                  src={`/products/${encodeURIComponent("Cigar Pockets .#cloth #rajputana #store #wedding #collection #post.jpg")}`}
                  alt="Accessories"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="text-sm md:text-base font-semibold text-gray-800 text-center group-hover:text-red-600 transition-colors">Accessories</h3>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-dark-text font-['Poppins']">
              New Arrivals
            </h2>
            <Link href="/new-arrivals">
              <Button variant="link" className="font-semibold" style={{color: 'hsl(0, 84%, 55%)'}}>
                Explore <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {loadingFeatured
              ? Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-lg shadow-sm">
                    <Skeleton className="w-full h-48 md:h-64 rounded-t-lg" />
                    <div className="p-4 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-4 w-1/3" />
                    </div>
                  </div>
                ))
              : featuredProducts?.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
          </div>
        </div>
      </section>

      {/* Formal Essentials Section */}
      <section className="py-12" style={{backgroundColor: 'hsl(55, 100%, 98%)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative h-64 rounded-xl overflow-hidden group cursor-pointer shadow-lg hover:shadow-xl transition-shadow">
              <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-500"></div>
              <div className="absolute inset-0 flex items-center">
                <div className="p-8">
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2 font-['Poppins']">
                    Formal Essentials
                  </h3>
                  <p className="text-white mb-4">Sophisticated styles for the modern gentleman</p>
                  <Link href="/categories">
                    <Button 
                      className="font-semibold text-gray-900" 
                      style={{backgroundColor: '#f9bb26'}} 
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5a920'} 
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f9bb26'}
                    >
                      Shop Now
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
            
            <div className="relative h-64 rounded-xl overflow-hidden group cursor-pointer shadow-lg hover:shadow-xl transition-shadow">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-yellow-400"></div>
              <div className="absolute inset-0 flex items-center">
                <div className="p-8">
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2 font-['Poppins']">
                    Wedding Collection
                  </h3>
                  <p className="text-white mb-4">Elegant attire for your special day</p>
                  <Link href="/categories">
                    <Button 
                      className="font-semibold text-white" 
                      style={{backgroundColor: 'hsl(0, 84%, 55%)'}} 
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 50%)'} 
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 55%)'}
                    >
                      Shop Now
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Banners from Admin Panel */}
      {activeBanners.length > 0 && (
        <section className="py-12" style={{backgroundColor: 'hsl(55, 100%, 98%)'}}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeBanners.map((banner) => (
                <Link key={banner.id} href={banner.linkUrl || "/category/all"}>
                  <div className="relative h-64 rounded-xl overflow-hidden group cursor-pointer shadow-lg hover:shadow-xl transition-shadow">
                    {banner.imageUrl ? (
                      <img 
                        src={banner.imageUrl} 
                        alt={banner.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-red-500"></div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent"></div>
                    <div className="absolute inset-0 flex items-center">
                      <div className="p-8">
                        <h3 className="text-2xl md:text-3xl font-bold text-white mb-2 font-['Poppins']">
                          {banner.title}
                        </h3>
                        {banner.subtitle && (
                          <p className="text-white mb-4">{banner.subtitle}</p>
                        )}
                        <Button 
                          className="font-semibold text-white" 
                          style={{backgroundColor: 'hsl(0, 84%, 55%)'}} 
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 50%)'} 
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 55%)'}
                        >
                          Shop Now
                        </Button>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
      {/* Trending Section */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-dark-text font-['Poppins']">
              Trending Now
            </h2>
            <Link href="/offers">
              <Button variant="link" className="font-semibold" style={{color: 'hsl(0, 84%, 55%)'}}>
                View All <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {loadingTrending
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-lg shadow-sm">
                    <Skeleton className="w-full h-32 md:h-40 rounded-t-lg" />
                    <div className="p-3 space-y-1">
                      <Skeleton className="h-3 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))
              : trendingProducts?.slice(0, 6).map((product) => (
                  <Link key={product.id} href={`/product/${product.id}`}>
                    <div className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow group cursor-pointer">
                      <div className="relative overflow-hidden rounded-t-lg">
                        <img
                          src={product.images?.[0] ? `/products/${encodeURIComponent(product.images[0].replace('/products/', ''))}` : "/api/placeholder/300/400"}
                          alt={product.name}
                          className="w-full h-32 md:h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            console.log('Image failed to load:', product.images?.[0]);
                            e.currentTarget.src = "/api/placeholder/300/400";
                          }}
                        />
                        {product.isTrending && (
                          <div className="absolute top-1 left-1 bg-red-500 text-white px-1 py-0.5 rounded text-xs font-medium">
                            HOT
                          </div>
                        )}
                      </div>
                      <div className="p-3">
                        <h4 className="text-sm font-medium text-dark-text line-clamp-2 mb-1">
                          {product.name}
                        </h4>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-dark-text">
                            ₹{Number(product.price).toLocaleString()}
                          </span>
                          {product.originalPrice && (
                            <span className="text-xs text-green-600">
                              {Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)}% OFF
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>
      {/* Newsletter Signup */}
      <section className="py-12" style={{backgroundColor: '#f9bb26'}}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4 font-['Poppins']">
            Stay Updated with Latest Fashion
          </h2>
          <p className="text-lg mb-8 text-[#fffef5]">
            Get exclusive deals, new arrivals, and style tips delivered to your inbox
          </p>
          
          <div className="max-w-md mx-auto flex gap-4">
            <Input
              type="email"
              placeholder="Enter your email"
              className="flex-1 bg-white border-0"
            />
            <Button className="font-semibold whitespace-nowrap text-white" style={{backgroundColor: 'hsl(0, 84%, 55%)'}} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 50%)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 55%)'}>
              Subscribe
            </Button>
          </div>
          
          <p className="text-sm mt-4 text-[#fffef5]">
            * Get 10% off on your first order when you subscribe
          </p>
        </div>
      </section>
      <Footer />
      <MobileBottomNav />
      <WhatsAppButton />
    </div>
  );
}
