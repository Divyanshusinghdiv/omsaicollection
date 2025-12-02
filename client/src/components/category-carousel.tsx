import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/lib/constants";

export default function CategoryCarousel() {
  return (
    <section className="bg-white py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-dark-text mb-6 font-['Poppins']">
          Shop by Category
        </h2>
        
        <div className="flex overflow-x-auto space-x-4 pb-4 scrollbar-hide">
          {CATEGORIES.map((category) => (
            <Link key={category.id} href={`/category/${category.id}`}>
              <div className="flex-shrink-0 w-32 text-center group cursor-pointer">
                <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-3 transition-colors ${
                  category.id === "offers" 
                    ? "group-hover:bg-red-600" 
                    : "group-hover:bg-red-600"
                }`} style={{
                  backgroundColor: category.id === "offers" ? 'hsl(0, 84%, 55%)' : 'hsl(55, 80%, 85%)'
                }}>
                  <i className={`${category.icon} text-2xl ${
                    category.id === "offers" 
                      ? "text-white" 
                      : "group-hover:text-white"
                  }`} style={{
                    color: category.id === "offers" ? 'white' : 'hsl(0, 84%, 55%)'
                  }}></i>
                </div>
                <p className="text-sm font-medium text-dark-text">
                  {category.name}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
