import type { Context } from 'hono';
import { db } from '../services/dbService.js';
import { ResponseHelper } from '../utils/response.js';
import type { Product } from '../models/Product.js';
import { createProductSchema } from '../utils/validation.js';

export class ProductsController {
  static getAll = async (c: Context) => {
    const page = parseInt(c.req.query('page') || '1');
    const limit = parseInt(c.req.query('limit') || '10');
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await db.query('SELECT COUNT(*) FROM products');
    const total = parseInt(countResult.rows[0].count);

    // Get products
    const result = await db.query(
      'SELECT * FROM products ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );

    const products: Product[] = result.rows;

    return c.json(ResponseHelper.success({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    }));
  };

  static getById = async (c: Context) => {
    const id = parseInt(c.req.param('id'));
    
    if (isNaN(id)) {
      return c.json(ResponseHelper.error(
        'Invalid product ID',
        'INVALID_ID'
      ), 400);
    }

    const result = await db.query('SELECT * FROM products WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return c.json(ResponseHelper.error(
        'Product not found',
        'PRODUCT_NOT_FOUND'
      ), 404);
    }

    return c.json(ResponseHelper.success(result.rows[0]));
  };

  static create = async (c: Context) => {
    try {
      const body = await c.req.json();
      
      // Validate request body
      const validation = createProductSchema.safeParse(body);
      if (!validation.success) {
        return c.json(ResponseHelper.error(
          'Validation failed',
          'VALIDATION_ERROR',
          validation.error.format()
        ), 400);
      }

      const { name, description, price, stock, image } = validation.data;

      const result = await db.query(`
        INSERT INTO products (name, description, price, stock, image)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `, [name, description, price, stock, image]);

      return c.json(ResponseHelper.success(
        result.rows[0],
        'Product created successfully'
      ), 201);
    } catch (error) {
      return c.json(ResponseHelper.error(
        'Invalid request body',
        'INVALID_JSON'
      ), 400);
    }
  };

  static update = async (c: Context) => {
    const id = parseInt(c.req.param('id'));

    if (isNaN(id)) {
      return c.json(ResponseHelper.error(
        'Invalid product ID',
        'INVALID_ID'
      ), 400);
    }

    try {
      const body = await c.req.json();
      
      // Validate request body
      const validation = createProductSchema.safeParse(body);
      if (!validation.success) {
        return c.json(ResponseHelper.error(
          'Validation failed',
          'VALIDATION_ERROR',
          validation.error.format()
        ), 400);
      }

      const { name, description, price, stock, image } = validation.data;

      const result = await db.query(`
        UPDATE products 
        SET name = $1, description = $2, price = $3, stock = $4, image = $5
        WHERE id = $6
        RETURNING *
      `, [name, description, price, stock, image, id]);

      if (result.rows.length === 0) {
        return c.json(ResponseHelper.error(
          'Product not found',
          'PRODUCT_NOT_FOUND'
        ), 404);
      }

      return c.json(ResponseHelper.success(
        result.rows[0],
        'Product updated successfully'
      ));
    } catch (error) {
      return c.json(ResponseHelper.error(
        'Invalid request body',
        'INVALID_JSON'
      ), 400);
    }
  };

  static delete = async (c: Context) => {
    const id = parseInt(c.req.param('id'));

    if (isNaN(id)) {
      return c.json(ResponseHelper.error(
        'Invalid product ID',
        'INVALID_ID'
      ), 400);
    }

    const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return c.json(ResponseHelper.error(
        'Product not found',
        'PRODUCT_NOT_FOUND'
      ), 404);
    }

    return c.json(ResponseHelper.success(
      undefined,
      'Product deleted successfully'
    ));
  };
}