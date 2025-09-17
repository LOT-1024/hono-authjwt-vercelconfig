import { db } from '../src/services/dbService';
import bcrypt from 'bcrypt';

async function createTestUser() {
  try {
    await db.connect();
    
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const result = await db.query(`
      INSERT INTO users (username, password, email, first_name, last_name, gender)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, username, email
    `, ['john_doe', hashedPassword, 'john@example.com', 'John', 'Doe', 'male']);
    
    console.log('✅ Test user created:', result.rows[0]);
    await db.disconnect();
  } catch (error) {
    console.error('❌ Error creating test user:', error);
  }
}

createTestUser();