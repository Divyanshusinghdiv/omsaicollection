import { Heart, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@shared/schema";
import { useState } from "react";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export default function ProductCard({ product, className = "" }: ProductCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageError, setImageError] = useState(false);
  
  const discountPercentage = product.originalPrice
    ? Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)
    : 0;

  // Function to get properly encoded image URL
  const getImageUrl = (imageUrl: string) => {
    if (!imageUrl) return "/placeholder-product.svg";
    // If it's an /attached_assets/ URL, return as-is (already properly encoded in DB)
    if (imageUrl.startsWith('/attached_assets/')) {
      return imageUrl;
    }
    // If it's already a /products/ URL, encode it properly
    if (imageUrl.startsWith('/products/')) {
      const imageName = imageUrl.substring(10); // Remove '/products/' prefix
      return `/products/${encodeURIComponent(imageName)}`;
    }
    // If it's just the filename, add /products/ prefix and encode
    return `/products/${encodeURIComponent(imageUrl)}`;
  };

  // Get valid images array
  const images = product.images && Array.isArray(product.images) ? product.images.filter(img => img) : [];
  const hasMultipleImages = images.length > 1;

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push("★");
    }
    if (hasHalfStar) {
      stars.push("☆");
    }
    while (stars.length < 5) {
      stars.push("☆");
    }

    return stars.join("");
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm hover:shadow-lg transition-all duration-300 group cursor-pointer border border-gray-100 hover:border-gray-200 ${className}`}>
      <Link href={`/product/${product.id}`}>
        <div className="relative overflow-hidden rounded-t-lg bg-gray-50">
          <img
            src={getImageUrl(images[currentImageIndex] || "")}
            alt={product.name}
            className="w-full h-56 md:h-72 object-cover object-center group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              console.error('Product image failed to load:', e.currentTarget.src);
              setImageError(true);
              e.currentTarget.src = "/placeholder-product.svg";
            }}
          />

          {/* Image Navigation Arrows - Show only if multiple images */}
          {hasMultipleImages && !imageError && (
            <>
              <Button 
                variant="ghost" 
                size="sm"
                className="absolute left-2 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-black/20 hover:bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-0"
                onClick={prevImage}
              >
                <ChevronLeft className="h-4 w-4 text-white" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-black/20 hover:bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-0"
                onClick={nextImage}
              >
                <ChevronRight className="h-4 w-4 text-white" />
              </Button>
            </>
          )}

          {/* Image Dots Indicator - Only show if more than 1 image */}
          {hasMultipleImages && !imageError && images.length > 1 && (
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1 bg-black/20 rounded-full px-2 py-1">
              {images.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-all duration-200 ${
                    index === currentImageIndex ? 'bg-white scale-110' : 'bg-white/50 hover:bg-white/70'
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setCurrentImageIndex(index);
                  }}
                />
              ))}
            </div>
          )}

          {/* Image Counter - Show current image number */}
          {hasMultipleImages && !imageError && images.length > 1 && (
            <div className="absolute top-2 left-2 bg-black/50 rounded-full px-2 py-1 text-white text-xs font-medium">
              {currentImageIndex + 1}/{images.length}
            </div>
          )}
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.isFeatured && (
              <Badge className="text-white text-xs font-medium" style={{backgroundColor: 'hsl(0, 84%, 55%)'}}>
                NEW
              </Badge>
            )}
            {product.isTrending && (
              <Badge variant="destructive" className="text-xs font-medium">
                TRENDING
              </Badge>
            )}
            {discountPercentage > 0 && (
              <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs font-medium">
                {discountPercentage}% OFF
              </Badge>
            )}
          </div>

          {/* Wishlist Button */}
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-0"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // TODO: Add to wishlist functionality
            }}
          >
            <Heart className="h-4 w-4 text-gray-400 hover:text-red-500 transition-colors" />
          </Button>
        </div>

        <div className="p-4">
          <h3 className="font-semibold text-dark-text mb-1 line-clamp-2">
            {product.name}
          </h3>
          <p className="text-sm text-gray-600 mb-2">{product.brand}</p>
          
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <span className="text-lg font-bold text-dark-text">
                ₹{Number(product.price).toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-gray-500 line-through">
                  ₹{Number(product.originalPrice).toLocaleString()}
                </span>
              )}
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center">
            <div className="flex text-yellow-400 text-sm">
              {renderStars(Number(product.rating) || 0)}
            </div>
            <span className="text-xs text-gray-600 ml-1">
              ({product.reviewCount || 0})
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}
