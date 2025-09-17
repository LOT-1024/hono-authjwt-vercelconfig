import bcrypt from 'bcrypt';
import { db } from './dbService.js';
import type { User, SafeUser, CreateUserData } from '../models/User.js';

export class UserService {
  static async findByUsername(username: string): Promise<User | null> {
    const result = await db.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );
    return result.rows[0] || null;
  }

  static async findById(id: number): Promise<SafeUser | null> {
    const result = await db.query(
      'SELECT id, username, email, first_name, last_name, gender, image FROM users WHERE id = $1',
      [id]
    );
    
    if (!result.rows[0]) return null;
    
    const user = result.rows[0];
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      gender: user.gender,
      image: user.image,
    };
  }

  static async createUser(userData: CreateUserData): Promise<SafeUser> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const result = await db.query(`
      INSERT INTO users (username, password, email, first_name, last_name, gender, image)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, username, email, first_name, last_name, gender, image
    `, [
      userData.username,
      hashedPassword,
      userData.email,
      userData.first_name,
      userData.last_name,
      userData.gender,
      userData.image,
    ]);

    const user = result.rows[0];
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      gender: user.gender,
      image: user.image,
    };
  }

  static async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}