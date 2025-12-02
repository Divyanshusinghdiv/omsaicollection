import Header from "@/components/header";
import Footer from "@/components/footer";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import WhatsAppButton from "@/components/whatsapp-button";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  {
    id: "blazers",
    name: "Blazers",
    description: "Sophisticated blazers for every occasion",
    image: "/products/Bush%20Coats%20colour%20available.jpg",
    gradient: "from-gray-900 to-gray-700"
  },
  {
    id: "sherwani",
    name: "Sherwanis",
    description: "Traditional elegance for weddings",
    image: "/products/Wedding%20%23rajputana%20%23sherwani%20%23post%20%23wedding%20%23dress%20(1).jpg",
    gradient: "from-yellow-600 to-orange-500"
  },
  {
    id: "shirts",
    name: "Shirts",
    description: "Premium formal and casual shirts",
    image: "/products/Bush%20Coats%20colour%20available.jpg",
    gradient: "from-blue-600 to-indigo-700"
  },
  {
    id: "wedding",
    name: "Wedding Collection",
    description: "Complete wedding attire collection",
    image: "/products/Wedding%20%23rajputana%20%23sherwani%20%23post%20%23wedding%20%23dress%20(1).jpg",
    gradient: "from-red-600 to-pink-600"
  },
  {
    id: "formal",
    name: "Formal Wear",
    description: "Professional attire for business",
    image: "/products/Bush%20Coats%20colour%20available.jpg",
    gradient: "from-gray-800 to-slate-600"
  },
  {
    id: "kurtas",
    name: "Kurtas",
    description: "Traditional Indian kurtas",
    image: "/products/Banna%20sha%20%F0%9F%99%8F%F0%9F%9B%8D%EF%B8%8F%20%23rajputna%20%23collection.jpg",
    gradient: "from-green-600 to-emerald-500"
  }
];

export default function Categories() {
  return (
    <div className="min-h-screen bg-light-grey">
      <Header />
      
      <section className="py-12" style={{backgroundColor: 'hsl(55, 100%, 98%)'}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-dark-text mb-4 font-['Poppins']">
              Shop by Category
            </h1>
            <p className="text-lg text-gray-600">
              Discover our complete collection of traditional Indian menswear
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORIES.map((category) => (
              <Link key={category.id} href={`/category/${category.id}`}>
                <div className="relative h-80 rounded-xl overflow-hidden group cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-300">
                  <div className={`absolute inset-0 bg-gradient-to-br ${category.gradient}`}></div>
                  <div className="absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-40 transition-all duration-300"></div>
                  
                  <div className="relative z-10 h-full flex flex-col justify-end p-8">
                    <h2 className="text-3xl font-bold text-white mb-2 font-['Poppins'] group-hover:scale-105 transition-transform duration-300">
                      {category.name}
                    </h2>
                    <p className="text-white text-lg mb-4 opacity-90">
                      {category.description}
                    </p>
                    <Button 
                      className="w-fit font-semibold text-white" 
                      style={{backgroundColor: 'hsl(0, 84%, 55%)'}} 
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 50%)'} 
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'hsl(0, 84%, 55%)'}
                      data-testid={`button-shop-${category.id}`}
                    >
                      Shop Now
                    </Button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      <MobileBottomNav />
      <WhatsAppButton />
    </div>
  );
}
