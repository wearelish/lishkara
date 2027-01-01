import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { ProductController } from '../controllers/productController';
import { CartController } from '../controllers/cartController';
import { OrderController } from '../controllers/orderController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Lishkara API is running' });
});

// Auth routes
router.post('/auth/request-otp', AuthController.requestOTP);
router.post('/auth/verify-otp', AuthController.verifyOTP);
router.get('/auth/profile', authenticate, AuthController.getProfile);

// Product routes (public)
router.get('/products', ProductController.getProducts);
router.get('/products/:id', ProductController.getProductById);
router.get('/categories', ProductController.getCategories);

// Product routes (admin only)
router.post('/products', authenticate, requireAdmin, ProductController.createProduct);
router.put('/products/:id', authenticate, requireAdmin, ProductController.updateProduct);
router.delete('/products/:id', authenticate, requireAdmin, ProductController.deleteProduct);
router.post('/categories', authenticate, requireAdmin, ProductController.createCategory);

// Cart routes
router.get('/cart', authenticate, CartController.getCart);
router.post('/cart', authenticate, CartController.addToCart);
router.put('/cart/:id', authenticate, CartController.updateCartItem);
router.delete('/cart/:id', authenticate, CartController.removeFromCart);
router.delete('/cart', authenticate, CartController.clearCart);

// Order routes
router.post('/orders', authenticate, OrderController.createOrder);
router.get('/orders', authenticate, OrderController.getOrders);
router.get('/orders/:id', authenticate, OrderController.getOrderById);
router.put('/orders/:id/status', authenticate, requireAdmin, OrderController.updateOrderStatus);

export default router;
