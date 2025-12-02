import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CreditCard, Wallet, Banknote, ArrowLeft, CheckCircle } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PaymentPage() {
  const [, setLocation] = useLocation();
  const { items, getTotalPrice, clearCart } = useCart();
  const { toast } = useToast();
  
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "UPI">("COD");
  const [customerDetails, setCustomerDetails] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const details = sessionStorage.getItem("customerDetails");
    if (!details) {
      setLocation("/checkout");
      return;
    }
    setCustomerDetails(JSON.parse(details));
  }, [setLocation]);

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

  const COD_CHARGE = 100;
  const subtotal = getTotalPrice();
  const totalAmount = paymentMethod === "COD" ? subtotal + COD_CHARGE : subtotal;

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });
      if (!response.ok) {
        throw new Error("Failed to create order");
      }
      return response.json();
    },
    onSuccess: (data: any) => {
      clearCart();
      sessionStorage.removeItem("customerDetails");
      sessionStorage.setItem("orderConfirmation", JSON.stringify(data));
      setLocation("/order-confirmation");
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
    },
    onError: (error: any) => {
      toast({
        title: "Order Failed",
        description: error.message || "Failed to create order. Please try again.",
        variant: "destructive",
      });
      setIsProcessing(false);
    },
  });

  const handleCODPayment = () => {
    if (!customerDetails) return;

    setIsProcessing(true);

    const orderData = {
      customerName: customerDetails.customerName,
      customerEmail: customerDetails.customerEmail,
      customerPhone: customerDetails.customerPhone,
      customerAddress: customerDetails.customerAddress,
      paymentMethod: "COD",
      totalAmount: totalAmount.toFixed(2),
      items: cartProducts.map((item: any) => ({
        productId: item.productId,
        productName: item.product?.name || "Product",
        productImage: item.product?.images?.[0] || "",
        price: item.product?.price || "0",
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      })),
    };

    createOrderMutation.mutate(orderData);
  };

  const handleOnlinePayment = async () => {
    if (!customerDetails) return;

    setIsProcessing(true);

    try {
      const orderData = {
        customerName: customerDetails.customerName,
        customerEmail: customerDetails.customerEmail,
        customerPhone: customerDetails.customerPhone,
        customerAddress: customerDetails.customerAddress,
        paymentMethod: paymentMethod,
        totalAmount: totalAmount.toFixed(2),
        items: cartProducts.map((item: any) => ({
          productId: item.productId,
          productName: item.product?.name || "Product",
          productImage: item.product?.images?.[0] || "",
          price: item.product?.price || "0",
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
      };

      const response = await fetch("/api/orders/create-razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });
      
      if (!response.ok) {
        throw new Error("Failed to create Razorpay order");
      }
      
      const data = await response.json();

      if (!data.razorpayOrderId) {
        throw new Error("Failed to create Razorpay order");
      }

      if (!window.Razorpay) {
        throw new Error("Payment gateway is not available. Please refresh the page and try again.");
      }

      const options = {
        key: data.razorpayKeyId,
        amount: data.amount,
        currency: "INR",
        name: "Om Sai Collection",
        description: "Purchase from Om Sai Collection",
        order_id: data.razorpayOrderId,
        prefill: {
          name: customerDetails.customerName,
          email: customerDetails.customerEmail,
          contact: customerDetails.customerPhone,
        },
        theme: {
          color: "#eab308",
        },
        handler: async function (razorpayResponse: any) {
          const verifyData = {
            ...orderData,
            razorpayOrderId: razorpayResponse.razorpay_order_id,
            razorpayPaymentId: razorpayResponse.razorpay_payment_id,
            razorpaySignature: razorpayResponse.razorpay_signature,
          };

          createOrderMutation.mutate(verifyData);
        },
        modal: {
          ondismiss: function() {
            setIsProcessing(false);
            toast({
              title: "Payment Cancelled",
              description: "You cancelled the payment process.",
            });
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error: any) {
      toast({
        title: "Payment Failed",
        description: error.message || "Failed to initiate payment. Please try again.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  const handlePayment = () => {
    if (paymentMethod === "COD") {
      handleCODPayment();
    } else {
      handleOnlinePayment();
    }
  };

  if (!customerDetails || items.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-white py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => setLocation("/checkout")}
            className="mb-4"
            data-testid="button-back-checkout"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Checkout
          </Button>

          <h1 className="text-4xl font-bold mb-8 text-center bg-gradient-to-r from-yellow-600 to-red-600 bg-clip-text text-transparent">
            Select Payment Method
          </h1>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card className="p-6">
              <h3 className="font-bold mb-2">Delivering To:</h3>
              <p className="text-sm">{customerDetails.customerName}</p>
              <p className="text-sm text-gray-600">{customerDetails.customerEmail}</p>
              <p className="text-sm text-gray-600">{customerDetails.customerPhone}</p>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold mb-2">Order Summary:</h3>
              <p className="text-sm">{items.length} item(s)</p>
              <p className="text-sm text-gray-600">Subtotal: ₹{subtotal.toFixed(2)}</p>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold mb-2">Total Amount:</h3>
              <p className="text-3xl font-bold text-yellow-600" data-testid="text-total-amount">
                ₹{totalAmount.toFixed(2)}
              </p>
              {paymentMethod === "COD" && (
                <p className="text-xs text-gray-600 mt-1">Includes ₹100 COD charge</p>
              )}
            </Card>
          </div>

          <Card className="p-8">
            <h2 className="text-2xl font-bold mb-6">Choose Payment Method</h2>

            <RadioGroup value={paymentMethod} onValueChange={(value: any) => setPaymentMethod(value)}>
              <div className="space-y-4">
                <Card className={`p-6 cursor-pointer transition-all ${paymentMethod === "COD" ? "border-yellow-600 border-2 bg-yellow-50" : "hover:border-gray-400"}`}>
                  <div className="flex items-start gap-4">
                    <RadioGroupItem value="COD" id="cod" data-testid="radio-cod" />
                    <Label htmlFor="cod" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-3 mb-2">
                        <Banknote className="w-6 h-6 text-green-600" />
                        <span className="text-lg font-bold">Cash on Delivery (COD)</span>
                      </div>
                      <p className="text-sm text-gray-600 ml-9">
                        Pay when you receive your order. Extra charge: ₹100
                      </p>
                      {paymentMethod === "COD" && (
                        <div className="mt-3 ml-9 bg-yellow-100 border border-yellow-300 rounded p-3">
                          <p className="text-sm font-semibold text-yellow-800">
                            Total with COD charge: ₹{totalAmount.toFixed(2)}
                          </p>
                        </div>
                      )}
                    </Label>
                  </div>
                </Card>

                <Card className={`p-6 cursor-pointer transition-all ${paymentMethod === "UPI" ? "border-yellow-600 border-2 bg-yellow-50" : "hover:border-gray-400"}`}>
                  <div className="flex items-start gap-4">
                    <RadioGroupItem value="UPI" id="upi" data-testid="radio-upi" />
                    <Label htmlFor="upi" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-3 mb-2">
                        <Wallet className="w-6 h-6 text-purple-600" />
                        <span className="text-lg font-bold">UPI Payment</span>
                      </div>
                      <p className="text-sm text-gray-600 ml-9">
                        Pay using PhonePe, Google Pay, Paytm, or any UPI app
                      </p>
                    </Label>
                  </div>
                </Card>
              </div>
            </RadioGroup>

            <Separator className="my-8" />

            <div className="flex flex-col gap-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="font-semibold text-blue-900">Secure Payment</p>
                    <p className="text-sm text-blue-700">
                      Your payment information is encrypted and secure. Estimated delivery: 5-7 business days.
                    </p>
                  </div>
                </div>
              </div>

              <Button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-6 text-lg font-bold"
                data-testid="button-confirm-payment"
              >
                {isProcessing ? "Processing..." : `Confirm & Pay ₹${totalAmount.toFixed(2)}`}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
