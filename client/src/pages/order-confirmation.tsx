import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Package, Mail, MessageCircle, Calendar, MapPin } from "lucide-react";

export default function OrderConfirmationPage() {
  const [, setLocation] = useLocation();
  const [orderData, setOrderData] = useState<any>(null);

  useEffect(() => {
    const data = sessionStorage.getItem("orderConfirmation");
    if (!data) {
      setLocation("/");
      return;
    }
    const parsedData = JSON.parse(data);
    // Flatten the structure: backend returns { order: {...}, items: [...] }
    // We want to merge them into one object for easier access
    setOrderData({
      ...parsedData.order,
      items: parsedData.items
    });
  }, [setLocation]);

  if (!orderData) {
    return null;
  }

  const deliveryDate = new Date(orderData.estimatedDeliveryDate);
  const formattedDate = deliveryDate.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-white py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
              <CheckCircle className="w-12 h-12 text-green-600" data-testid="icon-success" />
            </div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-yellow-600 to-red-600 bg-clip-text text-transparent">
              Order Confirmed!
            </h1>
            <p className="text-gray-600 text-lg">
              Thank you for your purchase from Om Sai Collection
            </p>
          </div>

          <Card className="p-8 mb-6">
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-4">Order Details</h2>
                <div className="grid md:grid-cols-2 gap-4 bg-yellow-50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Order Number</p>
                    <p className="font-bold text-lg" data-testid="text-order-number">
                      {orderData.orderNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Payment Method</p>
                    <p className="font-bold text-lg" data-testid="text-payment-method">
                      {orderData.paymentMethod === "COD" ? "Cash on Delivery" : orderData.paymentMethod}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Amount</p>
                    <p className="font-bold text-lg text-yellow-600" data-testid="text-order-total">
                      ₹{Number(orderData.totalAmount).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Order Status</p>
                    <p className="font-bold text-lg capitalize" data-testid="text-order-status">
                      {orderData.orderStatus}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-yellow-600" />
                  Estimated Delivery
                </h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-blue-900 font-semibold" data-testid="text-delivery-date">
                    {formattedDate}
                  </p>
                  <p className="text-sm text-blue-700 mt-1">
                    Your order will be delivered within 5-7 business days
                  </p>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-yellow-600" />
                  Delivery Address
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="font-semibold">{orderData.customerName}</p>
                  <p className="text-gray-600">{orderData.customerAddress}</p>
                  <p className="text-gray-600 mt-2">
                    <span className="font-semibold">Phone:</span> {orderData.customerPhone}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-semibold">Email:</span> {orderData.customerEmail}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                  <Package className="w-5 h-5 text-yellow-600" />
                  Order Items
                </h3>
                {orderData.items?.map((item: any, index: number) => (
                  <div key={index} className="flex gap-4 pb-4 border-b last:border-0" data-testid={`order-item-${index}`}>
                    {item.productImage && (
                      <img
                        src={`/products/${encodeURIComponent(item.productImage.replace('/products/', ''))}`}
                        alt={item.productName}
                        className="w-20 h-20 object-cover rounded"
                      />
                    )}
                    <div className="flex-1">
                      <h4 className="font-semibold">{item.productName}</h4>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                      {item.size && (
                        <p className="text-sm text-gray-600">Size: {item.size}</p>
                      )}
                      {item.color && (
                        <p className="text-sm text-gray-600">Color: {item.color}</p>
                      )}
                      <p className="font-bold text-yellow-600">
                        ₹{(Number(item.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <Card className="p-6 bg-green-50 border-green-200">
              <div className="flex items-start gap-3">
                <Mail className="w-6 h-6 text-green-600 mt-1" />
                <div>
                  <h3 className="font-bold text-green-900 mb-1">Email Confirmation Sent</h3>
                  <p className="text-sm text-green-700">
                    A detailed receipt has been sent to {orderData.customerEmail}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-blue-50 border-blue-200">
              <div className="flex items-start gap-3">
                <MessageCircle className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-bold text-blue-900 mb-1">WhatsApp Updates</h3>
                  <p className="text-sm text-blue-700">
                    Order details have been sent to your WhatsApp
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <div className="flex gap-4 justify-center">
            <Button
              onClick={() => setLocation("/")}
              variant="outline"
              className="text-lg py-6 px-8"
              data-testid="button-continue-shopping"
            >
              Continue Shopping
            </Button>
            <Button
              onClick={() => window.print()}
              className="bg-red-600 hover:bg-red-700 text-lg py-6 px-8"
              data-testid="button-print-receipt"
            >
              Print Receipt
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
