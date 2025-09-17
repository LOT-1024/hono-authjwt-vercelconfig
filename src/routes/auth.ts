import { Hono } from 'hono';
import { AuthController } from '../controllers/authController.js';
import { authenticateToken } from '../middlewares/auth.js';

const auth = new Hono();

auth.post('/login', AuthController.login);
auth.post('/refresh', AuthController.refresh);
auth.get('/me', authenticateToken, AuthController.me);
auth.post('/logout', AuthController.logout);

export { auth };