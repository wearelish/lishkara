import { Request, Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export class ProductController {
  // Get all products with filters
  static async getProducts(req: Request, res: Response) {
    try {
      const {
        category,
        search,
        minPrice,
        maxPrice,
        sort = 'created_at',
        order = 'DESC',
        page = 1,
        limit = 20,
      } = req.query;

      let query = `
        SELECT p.*, c.name as category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = TRUE
      `;
      const params: any[] = [];
      let paramIndex = 1;

      if (category) {
        query += ` AND c.name = $${paramIndex}`;
        params.push(category);
        paramIndex++;
      }

      if (search) {
        query += ` AND (p.name ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
        params.push(`%${search}%`);
        paramIndex++;
      }

      if (minPrice) {
        query += ` AND p.price >= $${paramIndex}`;
        params.push(minPrice);
        paramIndex++;
      }

      if (maxPrice) {
        query += ` AND p.price <= $${paramIndex}`;
        params.push(maxPrice);
        paramIndex++;
      }

      query += ` ORDER BY p.${sort} ${order}`;
      
      const offset = (Number(page) - 1) * Number(limit);
      query += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(limit, offset);

      const result = await pool.query(query, params);

      // Get total count
      let countQuery = 'SELECT COUNT(*) FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_active = TRUE';
      const countParams: any[] = [];
      let countParamIndex = 1;

      if (category) {
        countQuery += ` AND c.name = $${countParamIndex}`;
        countParams.push(category);
        countParamIndex++;
      }

      if (search) {
        countQuery += ` AND (p.name ILIKE $${countParamIndex} OR p.description ILIKE $${countParamIndex})`;
        countParams.push(`%${search}%`);
        countParamIndex++;
      }

      const countResult = await pool.query(countQuery, countParams);
      const totalProducts = parseInt(countResult.rows[0].count);

      res.json({
        products: result.rows,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          totalProducts,
          totalPages: Math.ceil(totalProducts / Number(limit)),
        },
      });
    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({ message: 'Failed to get products' });
    }
  }

  // Get single product by ID
  static async getProductById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `SELECT p.*, c.name as category_name
         FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE p.id = $1 AND p.is_active = TRUE`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Product not found' });
      }

      // Get variants
      const variants = await pool.query(
        'SELECT * FROM product_variants WHERE product_id = $1',
        [id]
      );

      // Get reviews
      const reviews = await pool.query(
        `SELECT r.*, u.full_name as user_name
         FROM reviews r
         LEFT JOIN users u ON r.user_id = u.id
         WHERE r.product_id = $1
         ORDER BY r.created_at DESC
         LIMIT 10`,
        [id]
      );

      res.json({
        product: result.rows[0],
        variants: variants.rows,
        reviews: reviews.rows,
      });
    } catch (error) {
      console.error('Get product error:', error);
      res.status(500).json({ message: 'Failed to get product' });
    }
  }

  // Admin: Create product
  static async createProduct(req: AuthRequest, res: Response) {
    try {
      const {
        name,
        description,
        price,
        compareAtPrice,
        categoryId,
        brand,
        stockQuantity,
        sku,
        images,
      } = req.body;

      if (!name || !price) {
        return res.status(400).json({ message: 'Name and price are required' });
      }

      const result = await pool.query(
        `INSERT INTO products 
         (name, description, price, compare_at_price, category_id, brand, stock_quantity, sku, images)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          name,
          description,
          price,
          compareAtPrice || null,
          categoryId || null,
          brand || null,
          stockQuantity || 0,
          sku || null,
          images || [],
        ]
      );

      res.status(201).json({
        message: 'Product created successfully',
        product: result.rows[0],
      });
    } catch (error) {
      console.error('Create product error:', error);
      res.status(500).json({ message: 'Failed to create product' });
    }
  }

  // Admin: Update product
  static async updateProduct(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const {
        name,
        description,
        price,
        compareAtPrice,
        categoryId,
        brand,
        stockQuantity,
        sku,
        images,
        isActive,
      } = req.body;

      const result = await pool.query(
        `UPDATE products SET
         name = COALESCE($1, name),
         description = COALESCE($2, description),
         price = COALESCE($3, price),
         compare_at_price = COALESCE($4, compare_at_price),
         category_id = COALESCE($5, category_id),
         brand = COALESCE($6, brand),
         stock_quantity = COALESCE($7, stock_quantity),
         sku = COALESCE($8, sku),
         images = COALESCE($9, images),
         is_active = COALESCE($10, is_active),
         updated_at = NOW()
         WHERE id = $11
         RETURNING *`,
        [
          name,
          description,
          price,
          compareAtPrice,
          categoryId,
          brand,
          stockQuantity,
          sku,
          images,
          isActive,
          id,
        ]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Product not found' });
      }

      res.json({
        message: 'Product updated successfully',
        product: result.rows[0],
      });
    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({ message: 'Failed to update product' });
    }
  }

  // Admin: Delete product
  static async deleteProduct(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;

      const result = await pool.query(
        'UPDATE products SET is_active = FALSE WHERE id = $1 RETURNING *',
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Product not found' });
      }

      res.json({ message: 'Product deleted successfully' });
    } catch (error) {
      console.error('Delete product error:', error);
      res.status(500).json({ message: 'Failed to delete product' });
    }
  }

  // Get categories
  static async getCategories(req: Request, res: Response) {
    try {
      const result = await pool.query(
        'SELECT * FROM categories ORDER BY name ASC'
      );

      res.json({ categories: result.rows });
    } catch (error) {
      console.error('Get categories error:', error);
      res.status(500).json({ message: 'Failed to get categories' });
    }
  }

  // Admin: Create category
  static async createCategory(req: AuthRequest, res: Response) {
    try {
      const { name, description, imageUrl, parentId } = req.body;

      if (!name) {
        return res.status(400).json({ message: 'Category name is required' });
      }

      const result = await pool.query(
        `INSERT INTO categories (name, description, image_url, parent_id)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [name, description || null, imageUrl || null, parentId || null]
      );

      res.status(201).json({
        message: 'Category created successfully',
        category: result.rows[0],
      });
    } catch (error) {
      console.error('Create category error:', error);
      res.status(500).json({ message: 'Failed to create category' });
    }
  }
}
