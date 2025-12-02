import { Link, useLocation } from "wouter";
import { Home, Grid3X3, ShoppingCart, MessageCircle } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { WHATSAPP_NUMBER, WHATSAPP_MESSAGE } from "@/lib/constants";

export default function MobileBottomNav() {
  const [location] = useLocation();
  const { getTotalItems } = useCart();
  
  const totalItems = getTotalItems();

  const handleWhatsAppClick = () => {
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
    window.open(whatsappUrl, '_blank');
  };

  const navItems = [
    {
      icon: Home,
      label: "Home",
      href: "/",
      isActive: location === "/",
    },
    {
      icon: Grid3X3,
      label: "Categories",
      href: "/category/all",
      isActive: location.startsWith("/category"),
    },
    {
      icon: ShoppingCart,
      label: "Cart",
      href: "/cart",
      isActive: location === "/cart",
      badge: totalItems > 0 ? totalItems : undefined,
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      onClick: handleWhatsAppClick,
      isActive: false,
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="grid grid-cols-4 h-16">
        {navItems.map((item, index) => {
          const IconComponent = item.icon;
          const content = (
            <button
              onClick={item.onClick}
              className={`flex flex-col items-center justify-center space-y-1 w-full h-full transition-colors relative ${
                item.isActive
                  ? "text-red-600"
                  : "text-gray-500 hover:text-red-600"
              }`} style={item.isActive ? {color: 'hsl(0, 84%, 55%)'} : {}}
            >
              <IconComponent className="h-5 w-5" />
              <span className="text-xs font-medium">{item.label}</span>
              {item.badge && (
                <span className="absolute top-1 right-6 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium" style={{backgroundColor: 'hsl(0, 84%, 55%)'}}>
                  {item.badge}
                </span>
              )}
            </button>
          );

          if (item.href) {
            return (
              <Link key={index} href={item.href}>
                {content}
              </Link>
            );
          }

          return <div key={index}>{content}</div>;
        })}
      </div>
    </nav>
  );
}
