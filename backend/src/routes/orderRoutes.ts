import { Router } from 'express';
import { createOrder, listOrders, updateOrderStatus } from '../controllers/orderController';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, listOrders);
router.post('/', requireAuth, requireRole('cashier'), createOrder);
router.patch('/:id/status', requireAuth, requireRole('baker'), updateOrderStatus);

export default router;
