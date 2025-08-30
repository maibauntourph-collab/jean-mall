import { 
  type User, type InsertUser, 
  type NewsletterSubscriber, type InsertNewsletterSubscriber, 
  type ContactMessage, type InsertContactMessage,
  type Customer, type InsertCustomer,
  type Product, type InsertProduct,
  type Order, type InsertOrder,
  type OrderItem, type InsertOrderItem,
  type Shipment, type InsertShipment,
  type Return, type InsertReturn,
  type WishlistItem, type InsertWishlist,
  users, newsletterSubscribers, contactMessages, customers, products, orders, orderItems, shipments, returns, wishlist
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Newsletter operations
  subscribeToNewsletter(subscriber: InsertNewsletterSubscriber): Promise<NewsletterSubscriber>;
  isEmailSubscribed(email: string): Promise<boolean>;
  
  // Contact operations
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  getContactMessages(): Promise<ContactMessage[]>;
  
  // Customer operations
  getCustomer(id: string): Promise<Customer | undefined>;
  getCustomerByEmail(email: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer>;
  getAllCustomers(): Promise<Customer[]>;
  
  // Customer authentication operations
  authenticateCustomer(email: string, password: string): Promise<Customer | null>;
  setResetToken(email: string, token: string, expiry: Date): Promise<Customer | null>;
  getCustomerByResetToken(token: string): Promise<Customer | null>;
  clearResetToken(customerId: string): Promise<Customer | null>;
  
  // Product operations
  getProduct(id: string): Promise<Product | undefined>;
  getProducts(): Promise<Product[]>;
  getFeaturedProducts(): Promise<Product[]>;
  getProductsByCategory(category: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<boolean>;
  
  // Order operations
  getOrder(id: string): Promise<Order | undefined>;
  getOrdersByCustomer(customerId: string): Promise<Order[]>;
  getAllOrders(): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order>;
  updateProductInventory(id: string, quantity: number): Promise<Product>;
  
  // Order item operations
  getOrderItems(orderId: string): Promise<OrderItem[]>;
  createOrderItem(orderItem: InsertOrderItem): Promise<OrderItem>;
  
  // Shipment operations
  getShipment(orderId: string): Promise<Shipment | undefined>;
  createShipment(shipment: InsertShipment): Promise<Shipment>;
  updateShipmentStatus(id: string, status: string): Promise<Shipment>;
  
  // Return operations
  getReturnsByCustomer(customerId: string): Promise<Return[]>;
  getReturnsByOrder(orderId: string): Promise<Return[]>;
  createReturn(returnRequest: InsertReturn): Promise<Return>;
  updateReturnStatus(id: string, status: string): Promise<Return>;
  
  // Extended order operations with relations
  getOrdersWithDetails(customerId: string): Promise<any[]>;
  
  // Wishlist operations
  getWishlistByCustomer(customerId: string): Promise<WishlistItem[]>;
  addToWishlist(customerId: string, productId: string): Promise<WishlistItem>;
  removeFromWishlist(customerId: string, productId: string): Promise<boolean>;
  isInWishlist(customerId: string, productId: string): Promise<boolean>;
}


// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Newsletter operations
  async subscribeToNewsletter(insertSubscriber: InsertNewsletterSubscriber): Promise<NewsletterSubscriber> {
    const [subscriber] = await db.insert(newsletterSubscribers).values(insertSubscriber).returning();
    return subscriber;
  }

  async isEmailSubscribed(email: string): Promise<boolean> {
    const [subscriber] = await db.select().from(newsletterSubscribers).where(eq(newsletterSubscribers.email, email));
    return !!subscriber;
  }

  // Contact operations
  async createContactMessage(insertMessage: InsertContactMessage): Promise<ContactMessage> {
    const [message] = await db.insert(contactMessages).values(insertMessage).returning();
    return message;
  }

  async getContactMessages(): Promise<ContactMessage[]> {
    return await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
  }

  // Customer operations
  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer;
  }

  async getCustomerByEmail(email: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.email, email));
    return customer;
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const [customer] = await db.insert(customers).values(insertCustomer).returning();
    return customer;
  }

  async updateCustomer(id: string, updateCustomer: Partial<InsertCustomer>): Promise<Customer> {
    const [customer] = await db.update(customers).set({ ...updateCustomer, updatedAt: new Date() }).where(eq(customers.id, id)).returning();
    return customer;
  }

  // Customer authentication operations
  async authenticateCustomer(email: string, password: string): Promise<Customer | null> {
    const bcrypt = await import('bcryptjs');
    const customer = await this.getCustomerByEmail(email);
    if (!customer || !customer.password) {
      return null;
    }
    
    const isValid = await bcrypt.compare(password, customer.password);
    return isValid ? customer : null;
  }

  async setResetToken(email: string, token: string, expiry: Date): Promise<Customer | null> {
    const customer = await this.getCustomerByEmail(email);
    if (!customer) {
      return null;
    }
    
    const [updatedCustomer] = await db.update(customers)
      .set({ 
        resetToken: token, 
        resetTokenExpiry: expiry, 
        updatedAt: new Date() 
      })
      .where(eq(customers.id, customer.id))
      .returning();
    
    return updatedCustomer;
  }

  async getCustomerByResetToken(token: string): Promise<Customer | null> {
    const [customer] = await db.select()
      .from(customers)
      .where(eq(customers.resetToken, token));
    
    if (!customer || !customer.resetTokenExpiry) {
      return null;
    }
    
    // Check if token is expired
    if (customer.resetTokenExpiry < new Date()) {
      return null;
    }
    
    return customer;
  }

  async clearResetToken(customerId: string): Promise<Customer | null> {
    const [customer] = await db.update(customers)
      .set({ 
        resetToken: null, 
        resetTokenExpiry: null, 
        updatedAt: new Date() 
      })
      .where(eq(customers.id, customerId))
      .returning();
    
    return customer;
  }

  async getAllCustomers(): Promise<Customer[]> {
    return await db.select().from(customers).orderBy(desc(customers.createdAt));
  }

  // Product operations
  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getProducts(): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.isActive, true)).orderBy(desc(products.createdAt));
  }

  async getFeaturedProducts(): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.isFeatured, true));
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.category, category));
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(insertProduct).returning();
    return product;
  }

  async updateProduct(id: string, updateProduct: Partial<InsertProduct>): Promise<Product> {
    const [product] = await db.update(products).set({ ...updateProduct, updatedAt: new Date() }).where(eq(products.id, id)).returning();
    return product;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.update(products).set({ isActive: false }).where(eq(products.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  // Order operations
  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrdersByCustomer(customerId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.customerId, customerId)).orderBy(desc(orders.createdAt));
  }

  async getAllOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values(insertOrder).returning();
    return order;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [order] = await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
    return order;
  }

  // Order item operations
  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  }

  async createOrderItem(insertOrderItem: InsertOrderItem): Promise<OrderItem> {
    const [orderItem] = await db.insert(orderItems).values(insertOrderItem).returning();
    return orderItem;
  }

  async updateProductInventory(id: string, quantity: number): Promise<Product> {
    const [product] = await db.update(products).set({ stockQuantity: quantity, updatedAt: new Date() }).where(eq(products.id, id)).returning();
    return product;
  }

  // Shipment operations
  async getShipment(orderId: string): Promise<Shipment | undefined> {
    const [shipment] = await db.select().from(shipments).where(eq(shipments.orderId, orderId));
    return shipment;
  }

  async createShipment(insertShipment: InsertShipment): Promise<Shipment> {
    const [shipment] = await db.insert(shipments).values(insertShipment).returning();
    return shipment;
  }

  async updateShipmentStatus(id: string, status: string): Promise<Shipment> {
    const [shipment] = await db.update(shipments).set({ status, updatedAt: new Date() }).where(eq(shipments.id, id)).returning();
    return shipment;
  }

  // Return operations
  async getReturnsByCustomer(customerId: string): Promise<Return[]> {
    return await db.select().from(returns).where(eq(returns.customerId, customerId)).orderBy(desc(returns.createdAt));
  }

  async getReturnsByOrder(orderId: string): Promise<Return[]> {
    return await db.select().from(returns).where(eq(returns.orderId, orderId));
  }

  async createReturn(insertReturn: InsertReturn): Promise<Return> {
    const [returnRequest] = await db.insert(returns).values(insertReturn).returning();
    return returnRequest;
  }

  async updateReturnStatus(id: string, status: string): Promise<Return> {
    const [returnRequest] = await db.update(returns).set({ status, updatedAt: new Date() }).where(eq(returns.id, id)).returning();
    return returnRequest;
  }

  // Extended order operations with relations
  async getOrdersWithDetails(customerId: string): Promise<any[]> {
    try {
      console.log('Storage - Getting orders with details for customer:', customerId);
      
      // 먼저 주문만 조회
      const ordersResult = await db
        .select()
        .from(orders)
        .where(eq(orders.customerId, customerId))
        .orderBy(desc(orders.createdAt));
      
      console.log('Storage - Found orders:', ordersResult.length);
      
      if (ordersResult.length === 0) {
        console.log('Storage - No orders found, returning empty array');
        return [];
      }
      
      // 각 주문에 대해 주문 아이템과 상품 정보 조회
      const ordersWithDetails = await Promise.all(
        ordersResult.map(async (order) => {
          console.log('Storage - Processing order:', order.id);
          
          // 주문 아이템과 상품 정보 조회
          const orderItemsResult = await db
            .select({
              id: orderItems.id,
              quantity: orderItems.quantity,
              size: orderItems.size,
              color: orderItems.color,
              price: orderItems.price,
              product: {
                id: products.id,
                name: products.name,
                imageUrls: products.imageUrls,
                category: products.category,
              }
            })
            .from(orderItems)
            .leftJoin(products, eq(orderItems.productId, products.id))
            .where(eq(orderItems.orderId, order.id));
          
          console.log('Storage - Found order items for order', order.id, ':', orderItemsResult.length);
          
          // 배송 정보 조회
          const [shipment] = await db
            .select()
            .from(shipments)
            .where(eq(shipments.orderId, order.id));
          
          // 반품 정보 조회
          const returnsResult = await db
            .select()
            .from(returns)
            .where(eq(returns.orderId, order.id));
          
          const orderDetail = {
            ...order,
            order_items: orderItemsResult,
            shipment: shipment || null,
            returns: returnsResult,
          };
          
          console.log('Storage - Order detail created for', order.id);
          return orderDetail;
        })
      );
      
      console.log('Storage - Orders with details prepared:', ordersWithDetails.length);
      return ordersWithDetails;
    } catch (error) {
      console.error('Storage - Error in getOrdersWithDetails:', error);
      throw error;
    }
  }

  // Wishlist operations
  async getWishlistByCustomer(customerId: string): Promise<WishlistItem[]> {
    return await db
      .select()
      .from(wishlist)
      .where(eq(wishlist.customerId, customerId))
      .orderBy(desc(wishlist.addedAt));
  }

  async addToWishlist(customerId: string, productId: string): Promise<WishlistItem> {
    const [item] = await db
      .insert(wishlist)
      .values({ customerId, productId })
      .onConflictDoNothing()
      .returning();
    
    if (!item) {
      // 이미 존재하는 경우 기존 아이템 반환
      const [existingItem] = await db
        .select()
        .from(wishlist)
        .where(sql`${wishlist.customerId} = ${customerId} AND ${wishlist.productId} = ${productId}`);
      return existingItem;
    }
    
    return item;
  }

  async removeFromWishlist(customerId: string, productId: string): Promise<boolean> {
    const result = await db
      .delete(wishlist)
      .where(sql`${wishlist.customerId} = ${customerId} AND ${wishlist.productId} = ${productId}`);
    
    return (result.rowCount || 0) > 0;
  }

  async isInWishlist(customerId: string, productId: string): Promise<boolean> {
    const [item] = await db
      .select()
      .from(wishlist)
      .where(sql`${wishlist.customerId} = ${customerId} AND ${wishlist.productId} = ${productId}`);
    
    return !!item;
  }
}

export const storage = new DatabaseStorage();
