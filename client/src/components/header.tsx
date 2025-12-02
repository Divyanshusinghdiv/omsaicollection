import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, Heart, ShoppingCart, User, Menu, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { useCart } from "@/hooks/use-cart";
import horizontalLogo from "@assets/OM SAI (2) (2)_1764132915729.png";

export default function Header() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { getTotalItems } = useCart();

  const totalItems = getTotalItems();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/category/all?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/category/all", label: "Categories" },
    { href: "/new-arrivals", label: "New Arrivals" },
    { href: "/offers", label: "Offers" },
  ];

  return (
    <header className="navbar-royal sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-3 md:py-4">
          {/* Horizontal Logo */}
          <Link href="/" className="flex-shrink-0" data-testid="link-home-logo">
            <img 
              src={horizontalLogo}
              alt="Om Sai Collection" 
              className="h-14 md:h-16 lg:h-20 object-contain"
              onError={(e) => {
                console.log('Logo failed to load');
                e.currentTarget.style.display = 'none';
              }}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8 ml-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[#2d3748] hover:text-[#8b6914] transition-colors font-medium text-sm tracking-wide uppercase"
                data-testid={`link-nav-${link.label.toLowerCase().replace(' ', '-')}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-sm mx-6">
            <form onSubmit={handleSearch} className="relative w-full">
              <Input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10 bg-white/80 border-[#c9bfa3] focus:border-[#8b6914] text-sm"
                data-testid="input-search"
              />
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover:bg-transparent"
                data-testid="button-search"
              >
                <Search className="h-4 w-4 text-[#8b6914]" />
              </Button>
            </form>
          </div>

          {/* Right Icons */}
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" className="p-2 text-[#2d3748] hover:text-[#8b6914] hover:bg-transparent" data-testid="button-wishlist">
              <Heart className="h-5 w-5" />
            </Button>
            
            <Link href="/cart">
              <Button variant="ghost" size="sm" className="p-2 text-[#2d3748] hover:text-[#8b6914] hover:bg-transparent relative" data-testid="button-cart">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#8b1a1a] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium" data-testid="badge-cart-count">
                    {totalItems}
                  </span>
                )}
              </Button>
            </Link>

            <Link href="/admin-login">
              <Button variant="ghost" size="sm" className="p-2 text-[#2d3748] hover:text-[#8b6914] hover:bg-transparent" title="Admin Panel" data-testid="button-admin">
                <User className="h-5 w-5" />
              </Button>
            </Link>

            {/* Mobile Menu Button */}
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="md:hidden p-2 text-[#2d3748] hover:text-[#8b6914] hover:bg-transparent" data-testid="button-mobile-menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 bg-[#ece7db] border-r-2 border-[#8b6914]">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <SheetDescription className="sr-only">Main navigation menu for Om Sai Rajputana</SheetDescription>
                <div className="flex flex-col space-y-4 mt-6">
                  <img 
                    src={horizontalLogo}
                    alt="Om Sai Rajputana" 
                    className="h-14 object-contain mb-4"
                  />
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="text-[#2d3748] hover:text-[#8b6914] transition-colors font-medium py-3 uppercase tracking-wide text-base border-b border-[#8b6914]/20"
                      data-testid={`link-mobile-${link.label.toLowerCase().replace(' ', '-')}`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearch} className="relative">
            <Input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-10 bg-white/80 border-[#c9bfa3] focus:border-[#8b6914] text-sm"
              data-testid="input-search-mobile"
            />
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover:bg-transparent"
              data-testid="button-search-mobile"
            >
              <Search className="h-4 w-4 text-[#8b6914]" />
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
