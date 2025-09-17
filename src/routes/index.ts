import { Hono } from 'hono';
import { auth } from './auth.js';
import { products } from './products.js';

const routes = new Hono();

routes.route('/auth', auth);
routes.route('/products', products);

// Health check endpoint
routes.get('/health', (c) => {
  return c.json({
    status: 'success',
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
  });
});

export { routes };