import {
  categories,
  products,
  cartItems,
  banners,
  adminUsers,
  orders,
  orderItems,
} from "../shared/schema.js";
import { db } from "./db.js";
import { eq, desc, and } from "drizzle-orm";

/**
 * Database storage implementation
 */
export class DatabaseStorage {
  // Categories
  async getCategories() {
    return await db.select().from(categories).where(eq(categories.isActive, true));
  }

  async createCategory(categoryData) {
    const [category] = await db.insert(categories).values(categoryData).returning();
    return category;
  }

  // Products
  async getProducts(categoryId) {
    if (categoryId) {
      return await db.select().from(products)
        .where(and(eq(products.categoryId, categoryId), eq(products.inStock, true)))
        .orderBy(desc(products.createdAt));
    }
    return await db.select().from(products)
      .where(eq(products.inStock, true))
      .orderBy(desc(products.createdAt));
  }

  async getProduct(id) {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getFeaturedProducts() {
    const allFeatured = await db.select().from(products)
      .where(and(eq(products.isFeatured, true), eq(products.inStock, true)))
      .orderBy(desc(products.createdAt));
    
    const categoryGroups = {};
    for (const product of allFeatured) {
      if (!categoryGroups[product.categoryId]) {
        categoryGroups[product.categoryId] = [];
      }
      if (categoryGroups[product.categoryId].length < 2) {
        categoryGroups[product.categoryId].push(product);
      }
    }
    
    const diverseProducts = Object.values(categoryGroups).flat();
    return diverseProducts.slice(0, 8);
  }

  async getTrendingProducts() {
    const allTrending = await db.select().from(products)
      .where(and(eq(products.isTrending, true), eq(products.inStock, true)))
      .orderBy(desc(products.createdAt));
    
    const categoryGroups = {};
    for (const product of allTrending) {
      if (!categoryGroups[product.categoryId]) {
        categoryGroups[product.categoryId] = [];
      }
      if (categoryGroups[product.categoryId].length < 3) {
        categoryGroups[product.categoryId].push(product);
      }
    }
    
    const diverseProducts = Object.values(categoryGroups).flat();
    return diverseProducts.slice(0, 12);
  }

  async createProduct(productData) {
    const [product] = await db.insert(products).values([productData]).returning();
    return product;
  }

  async updateProduct(id, productData) {
    const [product] = await db.update(products)
      .set(productData)
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async deleteProduct(id) {
    await db.delete(products).where(eq(products.id, id));
  }

  // Cart
  async getCartItems(sessionId) {
    return await db.select().from(cartItems).where(eq(cartItems.sessionId, sessionId));
  }

  async addToCart(cartItemData) {
    const [cartItem] = await db.insert(cartItems).values(cartItemData).returning();
    return cartItem;
  }

  async updateCartItem(id, quantity) {
    const [cartItem] = await db.update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, id))
      .returning();
    return cartItem;
  }

  async removeFromCart(id) {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearCart(sessionId) {
    await db.delete(cartItems).where(eq(cartItems.sessionId, sessionId));
  }

  // Banners
  async getBanners() {
    return await db.select().from(banners)
      .where(eq(banners.isActive, true))
      .orderBy(banners.order);
  }

  async createBanner(bannerData) {
    const [banner] = await db.insert(banners).values(bannerData).returning();
    return banner;
  }

  async updateBanner(id, bannerData) {
    const [banner] = await db.update(banners)
      .set(bannerData)
      .where(eq(banners.id, id))
      .returning();
    return banner;
  }

  async deleteBanner(id) {
    await db.delete(banners).where(eq(banners.id, id));
  }

  // Admin user operations
  async getAdminByUsername(username) {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.username, username));
    return admin;
  }

  async getAdminById(id) {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.id, id));
    return admin;
  }

  async createAdmin(adminData) {
    const [admin] = await db.insert(adminUsers).values(adminData).returning();
    return admin;
  }

  async updateAdminLastLogin(id) {
    await db.update(adminUsers)
      .set({ lastLogin: new Date() })
      .where(eq(adminUsers.id, id));
  }

  // Orders
  async createOrder(orderData) {
    const [order] = await db.insert(orders).values(orderData).returning();
    return order;
  }

  async getOrders() {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
    
    // Fetch items for each order
    const ordersWithItems = await Promise.all(
      allOrders.map(async (order) => {
        const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
        return { ...order, items };
      })
    );
    
    return ordersWithItems;
  }

  async getOrderById(id) {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order) return null;
    
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
    return { ...order, items };
  }

  async updateOrder(id, orderData) {
    const [order] = await db.update(orders)
      .set({ ...orderData, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return order;
  }

  // Order Items
  async createOrderItem(orderItemData) {
    const [orderItem] = await db.insert(orderItems).values(orderItemData).returning();
    return orderItem;
  }

  async getOrderItems(orderId) {
    return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }
}

export const storage = new DatabaseStorage();
