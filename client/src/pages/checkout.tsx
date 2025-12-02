import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart, Package, MapPin, Phone, Mail, User } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import type { Product } from "@shared/schema";

export default function CheckoutPage() {
  const [, setLocation] = useLocation();
  const { items, getTotalPrice } = useCart();
  
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    customerAddress: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch product details for cart items
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const cartProducts = items.map((item: any) => {
    const product = products.find(p => p.id === item.productId);
    return {
      ...item,
      product,
    };
  });

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = "Name is required";
    }

    if (!formData.customerEmail.trim()) {
      newErrors.customerEmail = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail)) {
      newErrors.customerEmail = "Invalid email address";
    }

    if (!formData.customerPhone.trim()) {
      newErrors.customerPhone = "Phone number is required";
    } else if (!/^[0-9]{10}$/.test(formData.customerPhone.replace(/[\s-]/g, ""))) {
      newErrors.customerPhone = "Phone number must be 10 digits";
    }

    if (!formData.customerAddress.trim()) {
      newErrors.customerAddress = "Address is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      // Store customer details in sessionStorage for payment page
      sessionStorage.setItem("customerDetails", JSON.stringify(formData));
      setLocation("/payment");
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-white py-12">
        <div className="container mx-auto px-4 text-center">
          <ShoppingCart className="w-24 h-24 mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
          <Button
            onClick={() => setLocation("/category/all")}
            className="bg-red-600 hover:bg-red-700"
            data-testid="button-continue-shopping"
          >
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-white py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-8 text-center bg-gradient-to-r from-yellow-600 to-red-600 bg-clip-text text-transparent">
            Checkout
          </h1>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Customer Details Form */}
            <div>
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <User className="w-6 h-6 text-yellow-600" />
                  Customer Details
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="customerName" className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4" />
                      Full Name *
                    </Label>
                    <Input
                      id="customerName"
                      name="customerName"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.customerName}
                      onChange={(e) => {
                        setFormData({ ...formData, customerName: e.target.value });
                        setErrors({ ...errors, customerName: "" });
                      }}
                      className={errors.customerName ? "border-red-500" : ""}
                      data-testid="input-customer-name"
                    />
                    {errors.customerName && (
                      <p className="text-sm text-red-500 mt-1">{errors.customerName}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="customerEmail" className="flex items-center gap-2 mb-2">
                      <Mail className="w-4 h-4" />
                      Email Address *
                    </Label>
                    <Input
                      id="customerEmail"
                      name="customerEmail"
                      type="email"
                      placeholder="your.email@example.com"
                      value={formData.customerEmail}
                      onChange={(e) => {
                        setFormData({ ...formData, customerEmail: e.target.value });
                        setErrors({ ...errors, customerEmail: "" });
                      }}
                      className={errors.customerEmail ? "border-red-500" : ""}
                      data-testid="input-customer-email"
                    />
                    {errors.customerEmail && (
                      <p className="text-sm text-red-500 mt-1">{errors.customerEmail}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="customerPhone" className="flex items-center gap-2 mb-2">
                      <Phone className="w-4 h-4" />
                      Phone Number *
                    </Label>
                    <Input
                      id="customerPhone"
                      name="customerPhone"
                      type="tel"
                      placeholder="9876543210"
                      value={formData.customerPhone}
                      onChange={(e) => {
                        setFormData({ ...formData, customerPhone: e.target.value });
                        setErrors({ ...errors, customerPhone: "" });
                      }}
                      className={errors.customerPhone ? "border-red-500" : ""}
                      data-testid="input-customer-phone"
                    />
                    {errors.customerPhone && (
                      <p className="text-sm text-red-500 mt-1">{errors.customerPhone}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="customerAddress" className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4" />
                      Delivery Address *
                    </Label>
                    <Textarea
                      id="customerAddress"
                      name="customerAddress"
                      placeholder="Enter your complete delivery address with pincode"
                      rows={4}
                      value={formData.customerAddress}
                      onChange={(e) => {
                        setFormData({ ...formData, customerAddress: e.target.value });
                        setErrors({ ...errors, customerAddress: "" });
                      }}
                      className={errors.customerAddress ? "border-red-500" : ""}
                      data-testid="input-customer-address"
                    />
                    {errors.customerAddress && (
                      <p className="text-sm text-red-500 mt-1">{errors.customerAddress}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-red-600 hover:bg-red-700 text-white py-6 text-lg font-bold"
                    data-testid="button-proceed-payment"
                  >
                    Proceed to Payment
                  </Button>
                </form>
              </Card>
            </div>

            {/* Order Summary */}
            <div>
              <Card className="p-6 sticky top-4">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                  <Package className="w-6 h-6 text-yellow-600" />
                  Order Summary
                </h2>

                <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                  {cartProducts.map((item: any) => (
                    <div key={item.id} className="flex gap-4 pb-4 border-b" data-testid={`order-item-${item.productId}`}>
                      {item.product?.images?.[0] && (
                        <img
                          src={`/products/${encodeURIComponent(item.product.images[0].replace('/products/', ''))}`}
                          alt={item.product.name}
                          className="w-20 h-20 object-cover rounded"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="font-semibold" data-testid={`text-product-name-${item.productId}`}>
                          {item.product?.name || "Product"}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Quantity: {item.quantity}
                        </p>
                        {item.size && (
                          <p className="text-sm text-gray-600">Size: {item.size}</p>
                        )}
                        {item.color && (
                          <p className="text-sm text-gray-600">Color: {item.color}</p>
                        )}
                        <p className="font-bold text-yellow-600" data-testid={`text-price-${item.productId}`}>
                          ₹{(Number(item.product?.price || 0) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                <div className="space-y-2">
                  <div className="flex justify-between text-lg">
                    <span>Subtotal:</span>
                    <span data-testid="text-subtotal">₹{getTotalPrice().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span className="text-yellow-600" data-testid="text-total">
                      ₹{getTotalPrice().toFixed(2)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    * COD charges of ₹100 will be added if Cash on Delivery is selected
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
