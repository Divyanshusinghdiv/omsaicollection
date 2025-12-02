import { Link } from "wouter";
import { useState } from "react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import WhatsAppButton from "@/components/whatsapp-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, Trash2, ShoppingBag, User, Phone, MapPin } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";

export default function Cart() {
  const { items, updateQuantity, removeItem, clearCart, getTotalPrice } = useCart();
  const { toast } = useToast();
  
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const handleWhatsAppCheckout = () => {
    if (items.length === 0) return;
    
    if (!customerInfo.name.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter your name before checkout.",
        variant: "destructive",
      });
      return;
    }
    
    if (!customerInfo.phone.trim()) {
      toast({
        title: "Phone Number Required",
        description: "Please enter your phone number before checkout.",
        variant: "destructive",
      });
      return;
    }
    
    if (!customerInfo.address.trim()) {
      toast({
        title: "Delivery Address Required",
        description: "Please enter your delivery address before checkout.",
        variant: "destructive",
      });
      return;
    }
    
    const orderDetails = items.map(item => 
      `${item.name} - Size: ${item.size || 'N/A'} - Qty: ${item.quantity} - ₹${(item.price * item.quantity).toLocaleString()}`
    ).join('\n');
    
    const total = getTotalPrice();
    const message = `🛍️ *New Order from Om Sai Collection*\n\n` +
      `*Customer Details:*\n` +
      `Name: ${customerInfo.name}\n` +
      `Phone: ${customerInfo.phone}\n` +
      `Delivery Address: ${customerInfo.address}\n\n` +
      `*Order Details:*\n${orderDetails}\n\n` +
      `*Total Amount: ₹${total.toLocaleString()}*\n\n` +
      `Please confirm the order and provide payment details.`;
    
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    toast({
      title: "Redirecting to WhatsApp",
      description: "Your order details have been prepared. Complete your order on WhatsApp!",
    });
  };

  const subtotal = getTotalPrice();
  const shipping = subtotal > 1000 ? 0 : 50;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-light-grey">
        <Header />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-dark-slate mb-2">Your cart is empty</h1>
          <p className="text-gray-600 mb-8">
            Looks like you haven't added any items to your cart yet.
          </p>
          <Button asChild className="bg-royal-blue hover:bg-blue-800">
            <Link href="/">Continue Shopping</Link>
          </Button>
        </div>
        
        <Footer />
        <MobileBottomNav />
        <WhatsAppButton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-grey">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-dark-slate font-['Poppins']">
                Shopping Cart ({items.length} items)
              </h1>
              <Button
                variant="outline"
                onClick={clearCart}
                className="text-red-600 border-red-600 hover:bg-red-50"
              >
                Clear Cart
              </Button>
            </div>

            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="bg-white rounded-lg p-6">
                  <div className="flex items-start space-x-4">
                    {/* Product Image */}
                    <img
                      src={item.image && item.image.startsWith('/products/') 
                        ? `/products/${encodeURIComponent(item.image.substring(10))}` 
                        : item.image || "/placeholder-product.svg"}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-dark-slate mb-1">
                        {item.name}
                      </h3>
                      {item.size && (
                        <p className="text-sm text-gray-600">Size: {item.size}</p>
                      )}
                      {item.color && (
                        <p className="text-sm text-gray-600">Color: {item.color}</p>
                      )}
                      
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="font-bold text-dark-slate">
                          ₹{item.price.toLocaleString()}
                        </span>
                        {item.originalPrice && (
                          <span className="text-sm text-gray-500 line-through">
                            ₹{item.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="h-8 w-8 p-0"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                        className="w-16 text-center h-8"
                        min="1"
                      />
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="h-8 w-8 p-0"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Item Total and Remove */}
                    <div className="flex flex-col items-end space-y-2">
                      <span className="font-bold text-dark-slate">
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        className="text-red-600 hover:bg-red-50 h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 sticky top-24">
              <h2 className="text-xl font-bold text-dark-slate mb-6">
                Order Summary
              </h2>

              {/* Customer Information Form */}
              <div className="space-y-4 mb-6 pb-6 border-b">
                <h3 className="font-semibold text-dark-slate mb-3">Customer Information</h3>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Full Name *
                  </label>
                  <Input
                    type="text"
                    placeholder="Enter your name"
                    value={customerInfo.name}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                    className="w-full"
                    data-testid="input-customer-name"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone Number *
                  </label>
                  <Input
                    type="tel"
                    placeholder="Enter your phone number"
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                    className="w-full"
                    data-testid="input-customer-phone"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Delivery Address *
                  </label>
                  <Textarea
                    placeholder="Enter your complete delivery address"
                    value={customerInfo.address}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                    className="w-full resize-none"
                    rows={3}
                    data-testid="input-customer-address"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">₹{subtotal.toLocaleString()}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className={`font-medium ${shipping === 0 ? 'text-green-600' : ''}`}>
                    {shipping === 0 ? 'FREE' : `₹${shipping}`}
                  </span>
                </div>
                
                {shipping === 0 && (
                  <p className="text-sm text-green-600">
                    🎉 Free shipping on orders above ₹1,000
                  </p>
                )}
                
                <Separator />
                
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>₹{total.toLocaleString()}</span>
                </div>
              </div>

              <Button
                className="w-full mt-6 bg-red-600 hover:bg-red-700 text-white py-3 font-bold"
                asChild
                data-testid="button-proceed-checkout"
              >
                <Link href="/checkout">Proceed to Checkout</Link>
              </Button>

              <Button
                onClick={handleWhatsAppCheckout}
                variant="outline"
                className="w-full mt-3 border-green-500 text-green-600 hover:bg-green-50"
                data-testid="button-checkout-whatsapp"
              >
                <i className="fab fa-whatsapp mr-2"></i>
                Checkout via WhatsApp
              </Button>

              <Button
                variant="outline"
                className="w-full mt-3"
                asChild
              >
                <Link href="/">Continue Shopping</Link>
              </Button>

              {/* Features */}
              <div className="mt-6 pt-6 border-t space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <i className="fas fa-shipping-fast mr-2 text-royal-blue"></i>
                  Free shipping on orders above ₹1,000
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <i className="fas fa-undo mr-2 text-royal-blue"></i>
                  Easy 30-day returns
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <i className="fas fa-shield-alt mr-2 text-royal-blue"></i>
                  Secure payment guaranteed
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
      <MobileBottomNav />
      <WhatsAppButton />
    </div>
  );
}
