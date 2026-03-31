import { Router } from 'express';
import authRouter from './auth.js';
import adminApprovalsRouter from './adminApprovals.js';
import storeRouter from './stores.js';
import productRouter from './products.js';
import cartRouter from './cart.js';
import orderRouter from './orders.js';
import paymentRouter from './payments.js';
import notificationRouter from './notifications.js';
import storeDashboard from './storeDashboard.js';
import storeProducts from './storeProducts.js';
import deliveryRouter from './delivery.js';

const router = Router();

router.use('/auth', authRouter);
router.use('/delivery', deliveryRouter);
router.use('/admin', adminApprovalsRouter);
router.use('/products', productRouter);
router.use('/cart', cartRouter);
router.use('/orders', orderRouter);
router.use('/payments', paymentRouter);
router.use('/notifications', notificationRouter);
router.use('/store-dashboard', storeDashboard);
router.use('/stores', storeRouter);
router.use('/store', storeProducts);

export default router;