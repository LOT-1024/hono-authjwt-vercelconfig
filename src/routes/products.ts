import { Hono } from 'hono';
import { ProductsController } from '../controllers/productsController.js';
import { authenticateToken } from '../middlewares/auth.js';

const products = new Hono();

// All product routes require authentication
products.use('*', authenticateToken);

products.get('/', ProductsController.getAll);
products.get('/:id', ProductsController.getById);
products.post('/', ProductsController.create);
products.put('/:id', ProductsController.update);
products.delete('/:id', ProductsController.delete);

export { products };