import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

export class OrderController {
  // Create order from cart
  static async createOrder(req: AuthRequest, res: Response) {
    const client = await pool.connect();
    
    try {
      const userId = req.user?.userId;
      const { shippingAddressId, paymentMethod } = req.body;

      if (!shippingAddressId) {
        return res.status(400).json({ message: 'Shipping address is required' });
      }

      await client.query('BEGIN');

      // Get cart items
      const cartItems = await client.query(
        `SELECT ci.*, p.name, p.price, p.images, p.stock_quantity,
         pv.price_adjustment
         FROM cart_items ci
         JOIN products p ON ci.product_id = p.id
         LEFT JOIN product_variants pv ON ci.variant_id = pv.id
         WHERE ci.user_id = $1 AND p.is_active = TRUE`,
        [userId]
      );

      if (cartItems.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ message: 'Cart is empty' });
      }

      // Calculate totals
      let subtotal = 0;
      for (const item of cartItems.rows) {
        const itemPrice = parseFloat(item.price) + parseFloat(item.price_adjustment || 0);
        subtotal += itemPrice * item.quantity;

        // Check stock
        if (item.quantity > item.stock_quantity) {
          await client.query('ROLLBACK');
          return res.status(400).json({
            message: `Insufficient stock for ${item.name}`,
          });
        }
      }

      const taxAmount = subtotal * 0.18; // 18% GST
      const shippingAmount = subtotal > 500 ? 0 : 50;
      const totalAmount = subtotal + taxAmount + shippingAmount;

      // Create order
      const orderNumber = `ORD-${Date.now()}-${uuidv4().substring(0, 8).toUpperCase()}`;
      
      const orderResult = await client.query(
        `INSERT INTO orders 
         (order_number, user_id, subtotal, tax_amount, shipping_amount, total_amount, 
          payment_method, shipping_address_id, status, payment_status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending', 'pending')
         RETURNING *`,
        [
          orderNumber,
          userId,
          subtotal,
          taxAmount,
          shippingAmount,
          totalAmount,
          paymentMethod || 'COD',
          shippingAddressId,
        ]
      );

      const order = orderResult.rows[0];

      // Create order items and update stock
      for (const item of cartItems.rows) {
        const itemPrice = parseFloat(item.price) + parseFloat(item.price_adjustment || 0);
        const itemSubtotal = itemPrice * item.quantity;

        await client.query(
          `INSERT INTO order_items 
           (order_id, product_id, variant_id, product_name, product_image, quantity, price, subtotal)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            order.id,
            item.product_id,
            item.variant_id,
            item.name,
            item.images ? item.images[0] : null,
            item.quantity,
            itemPrice,
            itemSubtotal,
          ]
        );

        // Update stock
        await client.query(
          'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2',
          [item.quantity, item.product_id]
        );
      }

      // Clear cart
      await client.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);

      await client.query('COMMIT');

      res.status(201).json({
        message: 'Order created successfully',
        order: {
          id: order.id,
          orderNumber: order.order_number,
          totalAmount: order.total_amount,
          status: order.status,
        },
      });
    } catch (error) {
      await client.query('ROLLBACK');
      console.error('Create order error:', error);
      res.status(500).json({ message: 'Failed to create order' });
    } finally {
      client.release();
    }
  }

  // Get user orders
  static async getOrders(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const isAdmin = req.user?.role === 'admin';

      let query = `
        SELECT o.*, a.address_line1, a.city, a.state, a.postal_code
        FROM orders o
        LEFT JOIN addresses a ON o.shipping_address_id = a.id
      `;

      const params: any[] = [];
      
      if (!isAdmin) {
        query += ' WHERE o.user_id = $1';
        params.push(userId);
      }

      query += ' ORDER BY o.created_at DESC';

      const result = await pool.query(query, params);

      res.json({ orders: result.rows });
    } catch (error) {
      console.error('Get orders error:', error);
      res.status(500).json({ message: 'Failed to get orders' });
    }
  }

  // Get order by ID
  static async getOrderById(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;
      const isAdmin = req.user?.role === 'admin';

      let query = `
        SELECT o.*, a.*, u.full_name, u.email, u.phone
        FROM orders o
        LEFT JOIN addresses a ON o.shipping_address_id = a.id
        LEFT JOIN users u ON o.user_id = u.id
        WHERE o.id = $1
      `;
      const params: any[] = [id];

      if (!isAdmin) {
        query += ' AND o.user_id = $2';
        params.push(userId);
      }

      const orderResult = await pool.query(query, params);

      if (orderResult.rows.length === 0) {
        return res.status(404).json({ message: 'Order not found' });
      }

      // Get order items
      const itemsResult = await pool.query(
        'SELECT * FROM order_items WHERE order_id = $1',
        [id]
      );

      res.json({
        order: orderResult.rows[0],
        items: itemsResult.rows,
      });
    } catch (error) {
      console.error('Get order error:', error);
      res.status(500).json({ message: 'Failed to get order' });
    }
  }

  // Admin: Update order status
  static async updateOrderStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status, trackingNumber } = req.body;

      const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }

      const result = await pool.query(
        `UPDATE orders SET 
         status = $1, 
         tracking_number = COALESCE($2, tracking_number),
         updated_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [status, trackingNumber || null, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Order not found' });
      }

      res.json({
        message: 'Order status updated successfully',
        order: result.rows[0],
      });
    } catch (error) {
      console.error('Update order status error:', error);
      res.status(500).json({ message: 'Failed to update order status' });
    }
  }
}
