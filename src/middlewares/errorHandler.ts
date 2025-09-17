import type { Context, Next } from 'hono';
import { ResponseHelper } from '../utils/response.js';

export const errorHandler = async (c: Context, next: Next) => {
  try {
    await next();
  } catch (error) {
    console.error('🚨 Unhandled error:', error);
    
    if (error instanceof Error) {
      // Handle JWT errors
      if (error.name === 'TokenExpiredError') {
        return c.json(ResponseHelper.error(
          'Authentication token has expired',
          'AUTH_TOKEN_EXPIRED',
          { expiredAt: (error as any).expiredAt }
        ), 401);
      }
      
      if (error.name === 'JsonWebTokenError') {
        return c.json(ResponseHelper.error(
          'Invalid authentication token',
          'AUTH_TOKEN_INVALID'
        ), 403);
      }
      
      // Handle database errors
      if (error.message.includes('duplicate key')) {
        return c.json(ResponseHelper.error(
          'Resource already exists',
          'DUPLICATE_RESOURCE'
        ), 409);
      }
    }
    
    // Generic error response
    return c.json(ResponseHelper.error(
      'Internal server error',
      'INTERNAL_ERROR'
    ), 500);
  }
};