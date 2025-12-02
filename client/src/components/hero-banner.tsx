import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Banner } from "@shared/schema";

import defaultBanner1 from "@assets/WhatsApp Image 2025-11-26 at 10.44.59_1764134189404.jpeg";
import defaultBanner2 from "@assets/WhatsApp Image 2025-11-26 at 10.38.02 (2)_1764134189405.jpeg";
import defaultBanner3 from "@assets/WhatsApp Image 2025-11-26 at 10.38.02 (1)_1764134189406.jpeg";
import defaultBanner4 from "@assets/WhatsApp Image 2025-11-26 at 10.38.02_1764134189406.jpeg";

const defaultBannerImages = [defaultBanner1, defaultBanner2, defaultBanner3, defaultBanner4];

export default function HeroBanner() {
  const { data: banners } = useQuery<Banner[]>({
    queryKey: ["/api/banners"],
  });

  const activeBanners = banners?.filter(b => b.isActive).sort((a, b) => (a.order || 0) - (b.order || 0)) || [];
  const bannerImages = activeBanners.length > 0 
    ? activeBanners.map(b => b.imageUrl || "") 
    : defaultBannerImages;

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi) return;
    const autoplay = setInterval(() => {
      emblaApi.scrollNext();
    }, 4000);
    return () => clearInterval(autoplay);
  }, [emblaApi]);

  return (
    <section className="relative overflow-hidden bg-[#edab0e]" data-testid="hero-banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 items-center">
          
          {/* Left Side - Text Content */}
          <div className="text-center lg:text-left order-2 lg:order-1">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3 font-['Poppins']">
              Festive Collection 2025
            </h2>
            <p className="text-base md:text-lg text-white mb-5">
              Premium Traditional Wear for Every Celebration
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <Link href="/categories">
                <Button 
                  className="px-6 py-2 font-semibold text-white" 
                  style={{backgroundColor: 'hsl(0, 84%, 55%)'}} 
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 50%)'} 
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 55%)'}
                  data-testid="button-shop-collection"
                >
                  Shop Collection
                </Button>
              </Link>
              <Link href="/offers">
                <Button 
                  className="px-6 py-2 font-semibold bg-white text-[#8b6914] hover:bg-gray-100"
                  data-testid="button-view-offers"
                >
                  View Offers
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Side - Banner Slider Box with Royal Texture */}
          <div className="banner-box-royal order-1 lg:order-2" data-testid="banner-slider-box">
            <div ref={emblaRef} className="overflow-hidden">
              <div className="flex">
                {bannerImages.map((image, index) => (
                  <div
                    key={index}
                    className="flex-[0_0_100%] min-w-0"
                  >
                    <img
                      src={image}
                      alt={activeBanners[index]?.title || `Om Sai Collection Banner ${index + 1}`}
                      className="w-full h-[180px] sm:h-[200px] md:h-[220px] lg:h-[250px] object-contain bg-[#f5f0e6]"
                      data-testid={`banner-image-${index}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Navigation Arrows */}
            {bannerImages.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#8b6914] rounded-full shadow-lg z-20 h-7 w-7 md:h-8 md:w-8"
                  onClick={scrollPrev}
                  data-testid="button-banner-prev"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#8b6914] rounded-full shadow-lg z-20 h-7 w-7 md:h-8 md:w-8"
                  onClick={scrollNext}
                  data-testid="button-banner-next"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>

                {/* Dot Indicators */}
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                  {bannerImages.map((_, index) => (
                    <button
                      key={index}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        index === selectedIndex
                          ? "bg-[#8b6914] scale-125"
                          : "bg-white/80 hover:bg-white"
                      }`}
                      onClick={() => scrollTo(index)}
                      data-testid={`button-banner-dot-${index}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
