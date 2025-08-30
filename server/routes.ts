import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { 
  insertNewsletterSubscriberSchema, 
  insertContactMessageSchema,
  insertCustomerSchema,
  insertProductSchema,
  insertOrderSchema,
  insertOrderItemSchema,
  insertReturnSchema,
  orders
} from "@shared/schema";
import { z } from "zod";
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import Stripe from "stripe";
import { getLocalizedProduct, getLocalizedProducts, type Language } from "@shared/productLocalizations";

// Stripe 설정
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Admin authentication
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      // Simple hardcoded admin credentials
      if (username === "citrinee" && password === "phantom1714") {
        // Set admin session
        (req as any).session.isAdmin = true;
        res.json({ message: "Admin login successful", isAdmin: true });
      } else {
        res.status(401).json({ message: "Invalid admin credentials" });
      }
    } catch (error) {
      res.status(500).json({ message: "Admin login failed" });
    }
  });

  app.get("/api/admin/status", async (req, res) => {
    try {
      const isAdmin = (req as any).session?.isAdmin || false;
      res.json({ isAdmin });
    } catch (error) {
      res.status(500).json({ message: "Failed to check admin status" });
    }
  });

  app.post("/api/admin/logout", async (req, res) => {
    try {
      (req as any).session.isAdmin = false;
      res.json({ message: "Admin logout successful" });
    } catch (error) {
      res.status(500).json({ message: "Admin logout failed" });
    }
  });

  // Admin middleware
  const requireAdmin = (req: any, res: any, next: any) => {
    if (req.session?.isAdmin) {
      next();
    } else {
      res.status(403).json({ message: "Admin access required" });
    }
  };

  // Customer authentication middleware
  const requireAuth = (req: any, res: any, next: any) => {
    console.log('RequireAuth - Session ID:', req.sessionID);
    console.log('RequireAuth - Session data:', req.session);
    console.log('RequireAuth - CustomerId in session:', req.session?.customerId);
    
    if (req.session?.customerId) {
      console.log('RequireAuth - PASSED');
      next();
    } else {
      console.log('RequireAuth - FAILED - No customerId');
      res.status(401).json({ message: "Authentication required" });
    }
  };

  // Customer authentication endpoints
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { firstName, lastName, email, password, phone, address, city, country } = req.body;
      
      // Validation
      if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ message: "필수 정보를 모두 입력해주세요." });
      }
      
      if (password.length < 6) {
        return res.status(400).json({ message: "비밀번호는 최소 6자 이상이어야 합니다." });
      }
      
      // Check if email already exists
      const existingCustomer = await storage.getCustomerByEmail(email);
      if (existingCustomer) {
        return res.status(400).json({ message: "이미 사용 중인 이메일입니다." });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Create customer
      const customerData = {
        firstName,
        lastName,
        email,
        password: hashedPassword,
        phone: phone || null,
        address: address || null,
        city: city || null,
        country: country || "Philippines"
      };
      
      const customer = await storage.createCustomer(customerData);
      
      // Remove password from response
      const { password: _, ...customerWithoutPassword } = customer;
      
      res.status(201).json({ 
        message: "회원가입이 완료되었습니다.", 
        customer: customerWithoutPassword 
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: "회원가입에 실패했습니다." });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "이메일과 비밀번호를 입력해주세요." });
      }
      
      const customer = await storage.authenticateCustomer(email, password);
      if (!customer) {
        return res.status(401).json({ message: "이메일 또는 비밀번호가 올바르지 않습니다." });
      }
      
      // Set session
      (req as any).session.customerId = customer.id;
      
      // 세션 강제 저장
      await new Promise<void>((resolve, reject) => {
        (req as any).session.save((err: any) => {
          if (err) {
            console.error('Session save error:', err);
            reject(err);
          } else {
            console.log('Login - Session saved successfully with customerId:', customer.id);
            resolve();
          }
        });
      });
      
      console.log('Login - Session ID:', req.sessionID);
      console.log('Login - Full session after save:', req.session);
      
      // Remove password from response
      const { password: _, ...customerWithoutPassword } = customer;
      
      res.json({ 
        message: "로그인에 성공했습니다.", 
        customer: customerWithoutPassword 
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: "로그인에 실패했습니다." });
    }
  });

  app.get("/api/auth/user", requireAuth, async (req, res) => {
    try {
      const customerId = (req as any).session.customerId;
      const customer = await storage.getCustomer(customerId);
      
      if (!customer) {
        return res.status(404).json({ message: "사용자를 찾을 수 없습니다." });
      }
      
      // Remove password from response
      const { password: _, ...customerWithoutPassword } = customer;
      
      res.json(customerWithoutPassword);
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ message: "사용자 정보를 가져오는데 실패했습니다." });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    try {
      (req as any).session.customerId = null;
      res.json({ message: "로그아웃되었습니다." });
    } catch (error) {
      res.status(500).json({ message: "로그아웃에 실패했습니다." });
    }
  });

  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "이메일을 입력해주세요." });
      }
      
      const customer = await storage.getCustomerByEmail(email);
      if (!customer) {
        // For security, don't reveal if email exists
        return res.json({ message: "비밀번호 재설정 링크가 이메일로 전송되었습니다." });
      }
      
      // Generate reset token (6-digit code)
      const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
      const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
      
      await storage.setResetToken(email, resetToken, expiry);
      
      // TODO: In production, send email with reset token
      // For demo purposes, we'll just log it
      console.log(`Reset code for ${email}: ${resetToken}`);
      
      res.json({ 
        message: "비밀번호 재설정 코드가 이메일로 전송되었습니다.",
        // Only for demo - remove in production
        resetCode: resetToken
      });
    } catch (error) {
      console.error('Forgot password error:', error);
      res.status(500).json({ message: "비밀번호 재설정 요청에 실패했습니다." });
    }
  });

  app.post("/api/auth/verify-reset-code", async (req, res) => {
    try {
      const { email, code } = req.body;
      
      if (!email || !code) {
        return res.status(400).json({ message: "이메일과 인증 코드를 입력해주세요." });
      }
      
      const customer = await storage.getCustomerByResetToken(code);
      if (!customer || customer.email !== email) {
        return res.status(400).json({ message: "인증 코드가 올바르지 않거나 만료되었습니다." });
      }
      
      res.json({ message: "인증 코드가 확인되었습니다." });
    } catch (error) {
      console.error('Verify reset code error:', error);
      res.status(500).json({ message: "인증 코드 확인에 실패했습니다." });
    }
  });

  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { email, code, newPassword } = req.body;
      
      if (!email || !code || !newPassword) {
        return res.status(400).json({ message: "모든 정보를 입력해주세요." });
      }
      
      if (newPassword.length < 6) {
        return res.status(400).json({ message: "비밀번호는 최소 6자 이상이어야 합니다." });
      }
      
      const customer = await storage.getCustomerByResetToken(code);
      if (!customer || customer.email !== email) {
        return res.status(400).json({ message: "인증 코드가 올바르지 않거나 만료되었습니다." });
      }
      
      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      // Update password and clear reset token
      await storage.updateCustomer(customer.id, { password: hashedPassword });
      await storage.clearResetToken(customer.id);
      
      res.json({ message: "비밀번호가 성공적으로 재설정되었습니다." });
    } catch (error) {
      console.error('Reset password error:', error);
      res.status(500).json({ message: "비밀번호 재설정에 실패했습니다." });
    }
  });

  // Newsletter subscription endpoint
  app.post("/api/newsletter/subscribe", async (req, res) => {
    try {
      const validatedData = insertNewsletterSubscriberSchema.parse(req.body);
      
      // Check if email is already subscribed
      const isSubscribed = await storage.isEmailSubscribed(validatedData.email);
      if (isSubscribed) {
        return res.status(400).json({ message: "Email is already subscribed to our newsletter" });
      }
      
      const subscriber = await storage.subscribeToNewsletter(validatedData);
      res.status(201).json({ message: "Successfully subscribed to newsletter", subscriber });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid email format", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to subscribe to newsletter" });
      }
    }
  });

  // Contact form submission endpoint
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactMessageSchema.parse(req.body);
      const message = await storage.createContactMessage(validatedData);
      res.status(201).json({ message: "Message sent successfully", contactMessage: message });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid form data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to send message" });
      }
    }
  });

  // Get contact messages (for admin purposes)
  app.get("/api/contact/messages", requireAdmin, async (req, res) => {
    try {
      const messages = await storage.getContactMessages();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve messages" });
    }
  });

  // Admin-only routes
  app.get("/api/admin/orders", requireAdmin, async (req, res) => {
    try {
      const orders = await storage.getAllOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve orders" });
    }
  });

  app.get("/api/admin/customers", requireAdmin, async (req, res) => {
    try {
      const customers = await storage.getAllCustomers();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve customers" });
    }
  });

  // Customer routes
  app.get("/api/customers", async (req, res) => {
    try {
      const customers = await storage.getAllCustomers();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve customers" });
    }
  });

  app.get("/api/customers/:id", async (req, res) => {
    try {
      const customer = await storage.getCustomer(req.params.id);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve customer" });
    }
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const validatedData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(validatedData);
      res.status(201).json({ message: "Customer created successfully", customer });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid customer data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create customer" });
      }
    }
  });

  app.put("/api/customers/:id", async (req, res) => {
    try {
      const partialSchema = insertCustomerSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const customer = await storage.updateCustomer(req.params.id, validatedData);
      res.json({ message: "Customer updated successfully", customer });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid customer data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update customer" });
      }
    }
  });

  // Product routes
  app.get("/api/products", async (req, res) => {
    try {
      const { category, featured, lang = 'ko' } = req.query;
      let products;
      
      if (featured === 'true') {
        products = await storage.getFeaturedProducts();
      } else if (category) {
        products = await storage.getProductsByCategory(category as string);
      } else {
        products = await storage.getProducts();
      }
      
      // Apply localization
      const localizedProducts = getLocalizedProducts(products, lang as Language);
      
      res.json(localizedProducts);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const { lang = 'ko' } = req.query;
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      // Apply localization
      const localizedProduct = getLocalizedProduct(product, lang as Language);
      
      res.json(localizedProduct);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve product" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validatedData);
      res.status(201).json({ message: "Product created successfully", product });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid product data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create product" });
      }
    }
  });

  app.put("/api/products/:id", async (req, res) => {
    try {
      const partialSchema = insertProductSchema.partial();
      const validatedData = partialSchema.parse(req.body);
      const product = await storage.updateProduct(req.params.id, validatedData);
      res.json({ message: "Product updated successfully", product });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid product data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update product" });
      }
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProduct(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json({ message: "Product deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Order routes
  app.get("/api/orders/customer/:customerId", async (req, res) => {
    try {
      const orders = await storage.getOrdersByCustomer(req.params.customerId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve orders" });
    }
  });

  // Customer order endpoints
  app.get("/api/orders/my-orders", requireAuth, async (req, res) => {
    try {
      const customerId = (req as any).session.customerId;
      console.log('MY-ORDERS - Fetching for customerId:', customerId);
      
      if (!customerId) {
        console.log('MY-ORDERS - No customerId in session');
        return res.status(401).json({ message: "Authentication required" });
      }
      
      // Storage 메서드 사용하여 주문과 상세 정보 조회
      const customerOrders = await storage.getOrdersWithDetails(customerId);
      
      console.log('MY-ORDERS - Found orders with details:', customerOrders.length);
      
      if (customerOrders.length === 0) {
        return res.json([]);
      }
      
      res.json(customerOrders);
    } catch (error: any) {
      console.error('MY-ORDERS - Error:', error);
      res.status(500).json({ message: "Failed to fetch orders", error: error.message });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      // Get order items as well
      const orderItems = await storage.getOrderItems(req.params.id);
      res.json({ ...order, items: orderItems });
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve order" });
    }
  });

  app.post("/api/orders", requireAuth, async (req, res) => {
    try {
      const { orderData, items } = req.body;
      const customerId = (req as any).session.customerId;
      
      // Check inventory availability for all items first
      if (items && items.length > 0) {
        for (const item of items) {
          const product = await storage.getProduct(item.productId);
          if (!product) {
            return res.status(400).json({ message: `Product not found: ${item.productName}` });
          }
          if (product.stockQuantity < item.quantity) {
            return res.status(400).json({ 
              message: `Insufficient stock for ${product.name}. Available: ${product.stockQuantity}, Requested: ${item.quantity}` 
            });
          }
        }
      }
      
      // Generate order number
      const orderNumber = `JC${Date.now()}`;
      const validatedOrderData = insertOrderSchema.parse({ 
        ...orderData, 
        customerId, // Use customerId from session instead of request body
        orderNumber 
      });
      
      const order = await storage.createOrder(validatedOrderData);
      
      // Create order items and update inventory
      if (items && items.length > 0) {
        for (const item of items) {
          const validatedItem = insertOrderItemSchema.parse({ ...item, orderId: order.id });
          await storage.createOrderItem(validatedItem);
          
          // Update product inventory by reducing stock quantity
          const product = await storage.getProduct(item.productId);
          if (product) {
            const newStock = product.stockQuantity - item.quantity;
            await storage.updateProductInventory(item.productId, newStock);
          }
        }
      }
      
      res.status(201).json({ message: "Order created successfully", order });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid order data", errors: error.errors });
      } else {
        console.error('Order creation error:', error);
        res.status(500).json({ message: "Failed to create order" });
      }
    }
  });

  app.put("/api/orders/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }
      
      const order = await storage.updateOrderStatus(req.params.id, status);
      res.json({ message: "Order status updated successfully", order });
    } catch (error) {
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // 테스트 엔드포인트
  app.get("/api/orders/test", requireAuth, async (req, res) => {
    try {
      const customerId = (req as any).session.customerId;
      console.log('TEST - customerId from session:', customerId);
      
      // 데이터베이스에서 직접 조회
      const directQuery = await db.select().from(orders).where(eq(orders.customerId, customerId));
      console.log('TEST - direct query result:', directQuery.length);
      
      res.json({ 
        customerId, 
        orderCount: directQuery.length,
        orders: directQuery 
      });
    } catch (error: any) {
      console.error('TEST endpoint error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Customer order endpoints
  app.get("/api/orders/my-orders", requireAuth, async (req, res) => {
    try {
      const customerId = (req as any).session.customerId;
      console.log('MY-ORDERS - Fetching for customerId:', customerId);
      
      if (!customerId) {
        console.log('MY-ORDERS - No customerId in session');
        return res.status(401).json({ message: "Authentication required" });
      }
      
      // Storage 메서드 사용하여 주문과 상세 정보 조회
      const customerOrders = await storage.getOrdersWithDetails(customerId);
      
      console.log('MY-ORDERS - Found orders with details:', customerOrders.length);
      
      if (customerOrders.length === 0) {
        return res.json([]);
      }
      
      res.json(customerOrders);
    } catch (error: any) {
      console.error('MY-ORDERS - Error:', error);
      res.status(500).json({ message: "Failed to fetch orders", error: error.message });
    }
  });

  // Return request endpoints
  app.post("/api/returns", requireAuth, async (req, res) => {
    try {
      const customerId = (req as any).session.customerId;
      const { orderId, reason, description } = req.body;
      
      if (!orderId || !reason) {
        return res.status(400).json({ message: "Order ID and reason are required" });
      }
      
      // Verify that the order belongs to the customer
      const order = await storage.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      
      if (order.customerId !== customerId) {
        return res.status(403).json({ message: "Unauthorized to request return for this order" });
      }
      
      // Check if order is delivered (only delivered orders can be returned)
      if (order.status !== 'delivered') {
        return res.status(400).json({ message: "Only delivered orders can be returned" });
      }
      
      // Check if return already exists for this order
      const existingReturns = await storage.getReturnsByOrder(orderId);
      if (existingReturns.length > 0) {
        return res.status(400).json({ message: "Return request already exists for this order" });
      }
      
      const returnData = {
        orderId,
        customerId,
        reason,
        description: description || null,
        status: 'pending',
        requestedAt: new Date()
      };
      
      const validatedReturnData = insertReturnSchema.parse(returnData);
      const returnRequest = await storage.createReturn(validatedReturnData);
      
      res.status(201).json({ 
        message: "Return request submitted successfully", 
        return: returnRequest 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid return data", errors: error.errors });
      } else {
        console.error('Return request error:', error);
        res.status(500).json({ message: "Failed to submit return request" });
      }
    }
  });

  // Stripe 결제 Intent 생성
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount } = req.body;
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ message: "Valid amount is required" });
      }

      // 모든 결제를 USD로 처리하여 Stripe 최소 금액 문제 해결
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.max(50, Math.round(amount * 1.76)), // PHP를 USD 센트로 변환 (1 PHP ≈ 1.76¢)
        currency: "usd",
        automatic_payment_methods: {
          enabled: true,
        },
      });

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        actualAmount: amount,
        chargedAmount: Math.max(0.50, amount / 57), // USD 금액
        currency: "USD"
      });
    } catch (error: any) {
      console.error('Payment intent creation error:', error);
      res.status(500).json({ 
        message: "Error creating payment intent: " + error.message 
      });
    }
  });

  // 찜상품 관련 API
  // 찜상품 목록 조회
  app.get("/api/wishlist", async (req, res) => {
    try {
      const customerId = (req as any).session.customerId;
      if (!customerId) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const wishlistItems = await storage.getWishlistByCustomer(customerId);
      res.json(wishlistItems);
    } catch (error) {
      console.error('Wishlist retrieval error:', error);
      res.status(500).json({ message: "Failed to retrieve wishlist" });
    }
  });

  // 찜상품 추가
  app.post("/api/wishlist/:productId", async (req, res) => {
    try {
      const customerId = (req as any).session.customerId;
      if (!customerId) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const { productId } = req.params;
      const wishlistItem = await storage.addToWishlist(customerId, productId);
      res.status(201).json({ message: "찜상품에 추가되었습니다", item: wishlistItem });
    } catch (error) {
      console.error('Add to wishlist error:', error);
      res.status(500).json({ message: "Failed to add to wishlist" });
    }
  });

  // 찜상품 제거
  app.delete("/api/wishlist/:productId", async (req, res) => {
    try {
      const customerId = (req as any).session.customerId;
      if (!customerId) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const { productId } = req.params;
      const removed = await storage.removeFromWishlist(customerId, productId);
      
      if (removed) {
        res.json({ message: "찜상품에서 제거되었습니다" });
      } else {
        res.status(404).json({ message: "Wishlist item not found" });
      }
    } catch (error) {
      console.error('Remove from wishlist error:', error);
      res.status(500).json({ message: "Failed to remove from wishlist" });
    }
  });

  // 찜상품 여부 확인
  app.get("/api/wishlist/check/:productId", async (req, res) => {
    try {
      const customerId = (req as any).session.customerId;
      if (!customerId) {
        return res.json({ isInWishlist: false });
      }

      const { productId } = req.params;
      const isInWishlist = await storage.isInWishlist(customerId, productId);
      res.json({ isInWishlist });
    } catch (error) {
      console.error('Check wishlist error:', error);
      res.status(500).json({ message: "Failed to check wishlist" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
