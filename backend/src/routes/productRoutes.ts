import { Router } from 'express';
import { listProducts } from '../controllers/productController';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, listProducts);

export default router;
