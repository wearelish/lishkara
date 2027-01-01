import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export class CartController {
  // Get user's cart
  static async getCart(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;

      const result = await pool.query(
        `SELECT ci.*, p.name, p.price, p.images, p.stock_quantity,
         pv.variant_name, pv.variant_value, pv.price_adjustment
         FROM cart_items ci
         JOIN products p ON ci.product_id = p.id
         LEFT JOIN product_variants pv ON ci.variant_id = pv.id
         WHERE ci.user_id = $1 AND p.is_active = TRUE
         ORDER BY ci.created_at DESC`,
        [userId]
      );

      const cartItems = result.rows.map((item) => ({
        ...item,
        finalPrice: parseFloat(item.price) + parseFloat(item.price_adjustment || 0),
        subtotal:
          (parseFloat(item.price) + parseFloat(item.price_adjustment || 0)) *
          item.quantity,
      }));

      const total = cartItems.reduce(
        (sum, item) => sum + item.subtotal,
        0
      );

      res.json({
        cartItems,
        total: total.toFixed(2),
        itemCount: cartItems.length,
      });
    } catch (error) {
      console.error('Get cart error:', error);
      res.status(500).json({ message: 'Failed to get cart' });
    }
  }

  // Add item to cart
  static async addToCart(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { productId, variantId, quantity = 1 } = req.body;

      if (!productId) {
        return res.status(400).json({ message: 'Product ID is required' });
      }

      // Check if product exists and is active
      const productCheck = await pool.query(
        'SELECT * FROM products WHERE id = $1 AND is_active = TRUE',
        [productId]
      );

      if (productCheck.rows.length === 0) {
        return res.status(404).json({ message: 'Product not found' });
      }

      // Check if item already in cart
      const existingItem = await pool.query(
        `SELECT * FROM cart_items 
         WHERE user_id = $1 AND product_id = $2 AND (variant_id = $3 OR (variant_id IS NULL AND $3 IS NULL))`,
        [userId, productId, variantId || null]
      );

      if (existingItem.rows.length > 0) {
        // Update quantity
        await pool.query(
          'UPDATE cart_items SET quantity = quantity + $1, updated_at = NOW() WHERE id = $2',
          [quantity, existingItem.rows[0].id]
        );
      } else {
        // Insert new item
        await pool.query(
          'INSERT INTO cart_items (user_id, product_id, variant_id, quantity) VALUES ($1, $2, $3, $4)',
          [userId, productId, variantId || null, quantity]
        );
      }

      res.json({ message: 'Item added to cart successfully' });
    } catch (error) {
      console.error('Add to cart error:', error);
      res.status(500).json({ message: 'Failed to add item to cart' });
    }
  }

  // Update cart item quantity
  static async updateCartItem(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { id } = req.params;
      const { quantity } = req.body;

      if (quantity < 1) {
        return res.status(400).json({ message: 'Quantity must be at least 1' });
      }

      const result = await pool.query(
        'UPDATE cart_items SET quantity = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING *',
        [quantity, id, userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Cart item not found' });
      }

      res.json({ message: 'Cart item updated successfully' });
    } catch (error) {
      console.error('Update cart error:', error);
      res.status(500).json({ message: 'Failed to update cart item' });
    }
  }

  // Remove item from cart
  static async removeFromCart(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const { id } = req.params;

      const result = await pool.query(
        'DELETE FROM cart_items WHERE id = $1 AND user_id = $2 RETURNING *',
        [id, userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Cart item not found' });
      }

      res.json({ message: 'Item removed from cart successfully' });
    } catch (error) {
      console.error('Remove from cart error:', error);
      res.status(500).json({ message: 'Failed to remove item from cart' });
    }
  }

  // Clear cart
  static async clearCart(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;

      await pool.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);

      res.json({ message: 'Cart cleared successfully' });
    } catch (error) {
      console.error('Clear cart error:', error);
      res.status(500).json({ message: 'Failed to clear cart' });
    }
  }
}
