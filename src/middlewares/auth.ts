import type { Context, Next } from 'hono';
import { JWTHelper } from '../utils/jwt.js';
import { ResponseHelper } from '../utils/response.js';

export const authenticateToken = async (c: Context, next: Next) => {
  const authHeader = c.req.header('authorization');
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return c.json(ResponseHelper.error(
      'Authentication token required',
      'AUTH_TOKEN_REQUIRED'
    ), 401);
  }

  try {
    const decoded = JWTHelper.verifyAccessToken(token);
    c.set('user', decoded);
    await next();
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'TokenExpiredError') {
        return c.json(ResponseHelper.error(
          'Authentication token has expired',
          'AUTH_TOKEN_EXPIRED',
          { expiredAt: (error as any).expiredAt }
        ), 401);
      }
    }
    
    return c.json(ResponseHelper.error(
      'Invalid authentication token',
      'AUTH_TOKEN_INVALID'
    ), 403);
  }
};