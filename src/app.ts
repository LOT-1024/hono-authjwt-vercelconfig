import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from './middlewares/logger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { routes } from './routes/index.js';

const app = new Hono();

// Global middlewares
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

app.use('*', logger);
app.use('*', errorHandler);

// Routes
app.route('/api', routes);

// Root endpoint
app.get('/', (c) => {
  return c.json({
    message: 'Enhanced Authentication API',
    version: '1.0.0',
    documentation: '/api/health',
  });
});

export default app;