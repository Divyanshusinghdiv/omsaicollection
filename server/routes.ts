import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProductSchema, insertCategorySchema, insertCartItemSchema, insertBannerSchema, insertAdminUserSchema, insertOrderSchema, insertOrderItemSchema } from "@shared/schema";
import { requireAuth, requireAdminRole, generateToken, comparePassword, hashPassword, type AuthenticatedRequest } from "./admin-auth";
import path from "path";
import fs from "fs";
import cookieParser from "cookie-parser";
import Razorpay from "razorpay";

export async function registerRoutes(app: Express): Promise<Server> {
  // Add cookie parser middleware
  app.use(cookieParser());

  // Admin Authentication Routes
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      const admin = await storage.getAdminByUsername(username);
      if (!admin || !admin.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await comparePassword(password, admin.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Update last login
      await storage.updateAdminLastLogin(admin.id);

      const token = generateToken({
        id: admin.id,
        username: admin.username,
        email: admin.email || "",
        role: admin.role || "admin",
      });

      // Set HTTP-only cookie
      res.cookie('adminToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      });

      res.json({
        id: admin.id,
        username: admin.username,
        email: admin.email,
        role: admin.role,
        isActive: admin.isActive,
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/admin/logout", (req, res) => {
    res.clearCookie('adminToken');
    res.json({ message: "Logged out successfully" });
  });

  app.get("/api/admin/me", requireAuth, async (req: AuthenticatedRequest, res) => {
    res.json(req.adminUser);
  });

  // Admin setup route (for initial admin creation)
  app.post("/api/admin/setup", async (req, res) => {
    try {
      // Check if any admin exists
      const existingAdmins = await storage.getAdminByUsername("admin");
      if (existingAdmins) {
        return res.status(400).json({ message: "Admin already exists" });
      }

      const { username, password, email } = req.body;
      if (!username || !password || !email) {
        return res.status(400).json({ message: "Username, password, and email are required" });
      }

      const passwordHash = await hashPassword(password);
      const admin = await storage.createAdmin({
        username,
        email,
        passwordHash,
        role: "admin",
        isActive: true,
      });

      res.json({
        id: admin.id,
        username: admin.username,
        email: admin.email,
        role: admin.role,
        message: "Admin created successfully",
      });
    } catch (error) {
      console.error("Admin setup error:", error);
      res.status(500).json({ message: "Failed to create admin" });
    }
  });
  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.json(category);
    } catch (error) {
      console.error("Error creating category:", error);
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  app.put("/api/categories/:id", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      const categoryData = insertCategorySchema.partial().parse(req.body);
      const category = await storage.updateCategory(req.params.id, categoryData);
      res.json(category);
    } catch (error) {
      console.error("Error updating category:", error);
      res.status(500).json({ message: "Failed to update category" });
    }
  });

  app.delete("/api/categories/:id", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      await storage.deleteCategory(req.params.id);
      res.json({ message: "Category deleted successfully" });
    } catch (error) {
      console.error("Error deleting category:", error);
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Products
  app.get("/api/products", async (req, res) => {
    try {
      const categoryId = req.query.categoryId as string;
      const products = await storage.getProducts(categoryId);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/featured", async (req, res) => {
    try {
      const products = await storage.getFeaturedProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching featured products:", error);
      res.status(500).json({ message: "Failed to fetch featured products" });
    }
  });

  app.get("/api/products/trending", async (req, res) => {
    try {
      const products = await storage.getTrendingProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching trending products:", error);
      res.status(500).json({ message: "Failed to fetch trending products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post("/api/products", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  app.put("/api/products/:id", async (req, res) => {
    try {
      const productData = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, productData);
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    try {
      await storage.deleteProduct(req.params.id);
      res.json({ message: "Product deleted successfully" });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Cart
  app.get("/api/cart/:sessionId", async (req, res) => {
    try {
      const cartItems = await storage.getCartItems(req.params.sessionId);
      res.json(cartItems);
    } catch (error) {
      console.error("Error fetching cart:", error);
      res.status(500).json({ message: "Failed to fetch cart" });
    }
  });

  app.post("/api/cart", async (req, res) => {
    try {
      const cartItemData = insertCartItemSchema.parse(req.body);
      const cartItem = await storage.addToCart(cartItemData);
      res.json(cartItem);
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(500).json({ message: "Failed to add to cart" });
    }
  });

  app.put("/api/cart/:id", async (req, res) => {
    try {
      const { quantity } = req.body;
      const cartItem = await storage.updateCartItem(req.params.id, quantity);
      res.json(cartItem);
    } catch (error) {
      console.error("Error updating cart item:", error);
      res.status(500).json({ message: "Failed to update cart item" });
    }
  });

  app.delete("/api/cart/:id", async (req, res) => {
    try {
      await storage.removeFromCart(req.params.id);
      res.json({ message: "Item removed from cart" });
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ message: "Failed to remove from cart" });
    }
  });

  app.delete("/api/cart/clear/:sessionId", async (req, res) => {
    try {
      await storage.clearCart(req.params.sessionId);
      res.json({ message: "Cart cleared" });
    } catch (error) {
      console.error("Error clearing cart:", error);
      res.status(500).json({ message: "Failed to clear cart" });
    }
  });

  // Orders
  app.post("/api/orders", async (req, res) => {
    try {
      const { 
        customerName, 
        customerEmail, 
        customerPhone, 
        customerAddress,
        paymentMethod,
        totalAmount,
        items,
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
      } = req.body;
      
      // Generate unique order number
      const orderNumber = `OM${Date.now()}`;
      
      // Calculate delivery date (3-5 business days from now)
      const estimatedDeliveryDate = new Date();
      estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 4);
      
      // Verify Razorpay signature if payment was made via Razorpay
      if (razorpayPaymentId && razorpaySignature && razorpayOrderId) {
        const crypto = await import("crypto");
        const expectedSignature = crypto
          .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "test_secret")
          .update(`${razorpayOrderId}|${razorpayPaymentId}`)
          .digest("hex");
        
        if (expectedSignature !== razorpaySignature) {
          return res.status(400).json({ message: "Invalid payment signature" });
        }
      }
      
      // Prepare order data
      const orderData = insertOrderSchema.parse({
        orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        customerAddress,
        paymentMethod,
        totalAmount,
        estimatedDeliveryDate,
        razorpayOrderId: razorpayOrderId || null,
        razorpayPaymentId: razorpayPaymentId || null,
        paymentStatus: razorpayPaymentId ? "completed" : (paymentMethod === "COD" ? "pending" : "pending"),
        orderStatus: "pending"
      });
      
      // Create order
      const createdOrder = await storage.createOrder(orderData);
      
      // Create order items
      const orderItemsData = items.map((item: any) => 
        insertOrderItemSchema.parse({
          ...item,
          orderId: createdOrder.id
        })
      );
      
      const createdOrderItems = await storage.createOrderItems(orderItemsData);
      
      res.json({
        order: createdOrder,
        items: createdOrderItems
      });
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get("/api/orders", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      const items = await storage.getOrderItems(req.params.id);
      res.json({ order, items });
    } catch (error) {
      console.error("Error fetching order:", error);
      res.status(500).json({ message: "Failed to fetch order" });
    }
  });

  app.patch("/api/orders/:id/status", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      const { status } = req.body;
      const order = await storage.updateOrderStatus(req.params.id, status);
      res.json(order);
    } catch (error) {
      console.error("Error updating order status:", error);
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  app.patch("/api/orders/:id/parcel-sent", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      const { parcelSent } = req.body;
      const order = await storage.updateOrderParcelSent(req.params.id, parcelSent);
      res.json(order);
    } catch (error) {
      console.error("Error updating parcel sent status:", error);
      res.status(500).json({ message: "Failed to update parcel sent status" });
    }
  });

  // Razorpay Integration Routes
  app.post("/api/orders/create-razorpay-order", async (req, res) => {
    try {
      const { totalAmount } = req.body;
      
      // Convert to paise (smallest currency unit)
      const amountInPaise = Math.round(parseFloat(totalAmount) * 100);
      
      // Initialize Razorpay instance
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID!,
        key_secret: process.env.RAZORPAY_KEY_SECRET!
      });
      
      // Create Razorpay order
      const order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `receipt_${Date.now()}`
      });
      
      res.json({
        razorpayOrderId: order.id,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency
      });
    } catch (error) {
      console.error("Error creating Razorpay order:", error);
      res.status(500).json({ message: "Failed to create Razorpay order" });
    }
  });

  // Banners
  app.get("/api/banners", async (req, res) => {
    try {
      const banners = await storage.getBanners();
      res.json(banners);
    } catch (error) {
      console.error("Error fetching banners:", error);
      res.status(500).json({ message: "Failed to fetch banners" });
    }
  });

  app.post("/api/banners", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      const bannerData = insertBannerSchema.parse(req.body);
      const banner = await storage.createBanner(bannerData);
      res.json(banner);
    } catch (error) {
      console.error("Error creating banner:", error);
      res.status(500).json({ message: "Failed to create banner" });
    }
  });

  app.put("/api/banners/:id", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      const bannerData = insertBannerSchema.partial().parse(req.body);
      const banner = await storage.updateBanner(req.params.id, bannerData);
      res.json(banner);
    } catch (error) {
      console.error("Error updating banner:", error);
      res.status(500).json({ message: "Failed to update banner" });
    }
  });

  app.delete("/api/banners/:id", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      await storage.deleteBanner(req.params.id);
      res.json({ message: "Banner deleted successfully" });
    } catch (error) {
      console.error("Error deleting banner:", error);
      res.status(500).json({ message: "Failed to delete banner" });
    }
  });

  // Seed default banners route
  app.post("/api/banners/seed-defaults", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      const defaultBanners = [
        {
          title: "Om Sai Rajputana Collection",
          subtitle: "Traditional Wear Store",
          imageUrl: "/attached_assets/WhatsApp Image 2025-11-26 at 10.44.59_1764134189404.jpeg",
          linkUrl: "/categories",
          isActive: true,
          order: 1,
        },
        {
          title: "Royal Weddings & Rich Tradition",
          subtitle: "Premium Sherwani Collection",
          imageUrl: "/attached_assets/WhatsApp Image 2025-11-26 at 10.38.02 (2)_1764134189405.jpeg",
          linkUrl: "/categories",
          isActive: true,
          order: 2,
        },
        {
          title: "Rajputaina Royal Culture",
          subtitle: "Rich Tradition Clothing",
          imageUrl: "/attached_assets/WhatsApp Image 2025-11-26 at 10.38.02 (1)_1764134189406.jpeg",
          linkUrl: "/categories",
          isActive: true,
          order: 3,
        },
        {
          title: "Om Sai Rajputana",
          subtitle: "Royal Culture & Rich Tradition",
          imageUrl: "/attached_assets/WhatsApp Image 2025-11-26 at 10.38.02_1764134189406.jpeg",
          linkUrl: "/categories",
          isActive: true,
          order: 4,
        },
      ];

      const createdBanners = [];
      for (const bannerData of defaultBanners) {
        const banner = await storage.createBanner(bannerData);
        createdBanners.push(banner);
      }

      res.json({ message: "Default banners added successfully", banners: createdBanners });
    } catch (error) {
      console.error("Error seeding default banners:", error);
      res.status(500).json({ message: "Failed to seed default banners" });
    }
  });

  // Get list of all available product images
  app.get("/api/images/products", requireAuth, requireAdminRole(), async (req, res) => {
    try {
      const productsDir = path.join(process.cwd(), 'client', 'public', 'products');
      const files = fs.readdirSync(productsDir);
      
      // Filter only image files
      const imageFiles = files.filter(file => {
        const ext = path.extname(file).toLowerCase();
        return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
      });
      
      res.json(imageFiles);
    } catch (error) {
      console.error("Error listing product images:", error);
      res.status(500).json({ message: "Failed to list images" });
    }
  });

  // Special route to handle product images with special characters
  app.get("/products/*", (req, res) => {
    try {
      // Decode the URL path properly to handle special characters and emojis
      const imagePath = decodeURIComponent(req.path.substring(10)); // Remove '/products/' prefix
      const fullPath = path.join(process.cwd(), 'client', 'public', 'products', imagePath);
      
      // Check if file exists
      if (fs.existsSync(fullPath)) {
        // Set proper content type
        const ext = path.extname(fullPath).toLowerCase();
        let contentType = 'image/jpeg';
        if (ext === '.png') contentType = 'image/png';
        if (ext === '.gif') contentType = 'image/gif';
        if (ext === '.webp') contentType = 'image/webp';
        
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'public, max-age=86400'); // Cache for 24 hours
        
        const fileStream = fs.createReadStream(fullPath);
        fileStream.pipe(res);
      } else {
        console.log(`Image not found: ${fullPath}`);
        res.status(404).json({ message: "Image not found" });
      }
    } catch (error) {
      console.error("Error serving product image:", error);
      res.status(500).json({ message: "Error serving image" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
