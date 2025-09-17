import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface AccessTokenPayload {
  userId: number;
  type: 'access';
  iat: number;
  exp: number;
}

export interface RefreshTokenPayload {
  userId: number;
  type: 'refresh';
  tokenId: string;
  iat: number;
  exp: number;
}

export class JWTHelper {
  static generateAccessToken(userId: number): string {
    return jwt.sign(
      { userId, type: 'access' },
      env.ACCESS_TOKEN_SECRET,
      { expiresIn: '1h' }
    );
  }

  static generateRefreshToken(userId: number, tokenId: string): string {
    return jwt.sign(
      { userId, type: 'refresh', tokenId },
      env.REFRESH_TOKEN_SECRET,
      { expiresIn: '30d' }
    );
  }

  static verifyAccessToken(token: string): AccessTokenPayload {
    return jwt.verify(token, env.ACCESS_TOKEN_SECRET) as AccessTokenPayload;
  }

  static verifyRefreshToken(token: string): RefreshTokenPayload {
    return jwt.verify(token, env.REFRESH_TOKEN_SECRET) as RefreshTokenPayload;
  }
}