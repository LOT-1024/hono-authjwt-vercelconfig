import crypto from 'crypto';
import { db } from './dbService.js';
import { JWTHelper } from '../utils/jwt.js';
import type { TokenPair } from '../models/RefreshToken.js';

export class AuthService {
  static async createTokenPair(userId: number): Promise<TokenPair> {
    const tokenId = crypto.randomUUID();
    const accessToken = JWTHelper.generateAccessToken(userId);
    const refreshToken = JWTHelper.generateRefreshToken(userId, tokenId);
    
    // Store refresh token in database
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    await db.query(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [userId, refreshToken, expiresAt]
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600, // 1 hour in seconds
    };
  }

  static async refreshTokens(refreshToken: string): Promise<TokenPair> {
    // Verify token format first
    const payload = JWTHelper.verifyRefreshToken(refreshToken);
    
    // Check if token exists in database and is not expired
    const result = await db.query(
      'SELECT user_id FROM refresh_tokens WHERE token = $1 AND expires_at > NOW()',
      [refreshToken]
    );

    if (result.rows.length === 0) {
      throw new Error('Invalid or expired refresh token');
    }

    const userId = result.rows[0].user_id;
    
    // Delete old refresh token
    await db.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
    
    // Create new token pair
    return this.createTokenPair(userId);
  }

  static async revokeRefreshToken(refreshToken: string): Promise<void> {
    await db.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
  }

  static async cleanExpiredTokens(): Promise<number> {
    const result = await db.query('DELETE FROM refresh_tokens WHERE expires_at < NOW()');
    return result.rowCount || 0;
  }
}