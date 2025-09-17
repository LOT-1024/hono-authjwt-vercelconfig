import { Client } from 'pg';
import { env } from '../config/env.js';

class DatabaseService {
  private client: Client;
  private isConnected: boolean = false;

  constructor() {
    this.client = new Client({
      connectionString: env.DATABASE_URL,
    });
  }

  async connect(): Promise<void> {
    if (!this.isConnected) {
      await this.client.connect();
      this.isConnected = true;
      console.log('✅ Database connected successfully');
    }
  }

  async disconnect(): Promise<void> {
    if (this.isConnected) {
      await this.client.end();
      this.isConnected = false;
      console.log('❌ Database disconnected');
    }
  }

  getClient(): Client {
    if (!this.isConnected) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.client;
  }

  async query(text: string, params?: any[]): Promise<any> {
    if (!this.isConnected) {
      await this.connect();
    }
    
    try {
      const start = Date.now();
      const result = await this.client.query(text, params);
      const duration = Date.now() - start;
      
      if (env.NODE_ENV === 'development') {
        console.log(`🔍 Query executed in ${duration}ms:`, text.slice(0, 50) + '...');
      }
      
      return result;
    } catch (error) {
      console.error('❌ Database query error:', error);
      throw error;
    }
  }
}

export const db = new DatabaseService();