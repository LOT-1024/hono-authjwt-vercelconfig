import type { Context } from 'hono';
import { UserService } from '../services/userService.js';
import { AuthService } from '../services/authService.js';
import { ResponseHelper } from '../utils/response.js';
import { loginSchema, refreshTokenSchema } from '../utils/validation.js';

export class AuthController {
  static login = async (c: Context) => {
    try {
      const body = await c.req.json();
      
      // Validate request body
      const validation = loginSchema.safeParse(body);
      if (!validation.success) {
        return c.json(ResponseHelper.error(
          'Validation failed',
          'VALIDATION_ERROR',
          validation.error.format()
        ), 400);
      }

      const { username, password } = validation.data;
      
      // Find user by username
      const user = await UserService.findByUsername(username);
      if (!user) {
        return c.json(ResponseHelper.error(
          'Invalid username or password',
          'AUTH_INVALID_CREDENTIALS'
        ), 401);
      }

      // Verify password
      const isValidPassword = await UserService.verifyPassword(password, user.password);
      if (!isValidPassword) {
        return c.json(ResponseHelper.error(
          'Invalid username or password',
          'AUTH_INVALID_CREDENTIALS'
        ), 401);
      }

      // Create token pair
      const tokens = await AuthService.createTokenPair(user.id);
      
      // Get safe user data
      const safeUser = await UserService.findById(user.id);

      return c.json(ResponseHelper.success({
        user: safeUser,
        tokens,
      }));
    } catch (error) {
      return c.json(ResponseHelper.error(
        'Invalid request body',
        'INVALID_JSON'
      ), 400);
    }
  };

  static refresh = async (c: Context) => {
    try {
      const body = await c.req.json();
      
      // Validate request body
      const validation = refreshTokenSchema.safeParse(body);
      if (!validation.success) {
        return c.json(ResponseHelper.error(
          'Validation failed',
          'VALIDATION_ERROR',
          validation.error.format()
        ), 400);
      }

      const { refreshToken } = validation.data;

      try {
        const tokens = await AuthService.refreshTokens(refreshToken);
        return c.json(ResponseHelper.success(tokens));
      } catch (error) {
        return c.json(ResponseHelper.error(
          'Invalid or expired refresh token',
          'AUTH_INVALID_REFRESH_TOKEN'
        ), 401);
      }
    } catch (error) {
      return c.json(ResponseHelper.error(
        'Invalid request body',
        'INVALID_JSON'
      ), 400);
    }
  };

  static me = async (c: Context) => {
    const { userId } = c.get('user');
    const user = await UserService.findById(userId);
    
    if (!user) {
      return c.json(ResponseHelper.error(
        'User not found',
        'USER_NOT_FOUND'
      ), 404);
    }

    return c.json(ResponseHelper.success(user));
  };

  static logout = async (c: Context) => {
    try {
      const body = await c.req.json();
      
      // Validate request body
      const validation = refreshTokenSchema.safeParse(body);
      if (!validation.success) {
        return c.json(ResponseHelper.error(
          'Validation failed',
          'VALIDATION_ERROR',
          validation.error.format()
        ), 400);
      }

      const { refreshToken } = validation.data;
      
      try {
        await AuthService.revokeRefreshToken(refreshToken);
        return c.json(ResponseHelper.success(
          undefined,
          'Logged out successfully'
        ));
      } catch (error) {
        // Even if token doesn't exist, we'll return success
        return c.json(ResponseHelper.success(
          undefined,
          'Logged out successfully'
        ));
      }
    } catch (error) {
      return c.json(ResponseHelper.error(
        'Invalid request body',
        'INVALID_JSON'
      ), 400);
    }
  };
}