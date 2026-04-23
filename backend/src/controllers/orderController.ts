import { Request, Response } from 'express';
import { Order, OrderStatus } from '../models/Order';
import { Product } from '../models/Product';
import { getIO } from '../config/socket';

const TAX_RATE = 0.17;

export const createOrder = async (req: Request, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const { items } = req.body as { items: { productId: string; quantity: number }[] };
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'items array is required' });
    }

    const productIds = items.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    const orderItems = items.map((i) => {
      const p = productMap.get(i.productId);
      if (!p) throw new Error(`Product not found: ${i.productId}`);
      return {
        productId: p._id,
        name: p.name,
        price: p.price,
        quantity: i.quantity,
      };
    });

    const subtotal = orderItems.reduce((s, it) => s + it.price * it.quantity, 0);
    const tax = +(subtotal * TAX_RATE).toFixed(2);
    const total = +(subtotal + tax).toFixed(2);

    const last = await Order.findOne().sort({ orderNumber: -1 }).select('orderNumber');
    const orderNumber = (last?.orderNumber || 0) + 1;

    const order = await Order.create({
      orderNumber,
      items: orderItems,
      subtotal,
      tax,
      total,
      status: 'pending',
      cashierId: req.user.id,
    });

    getIO().emit('order:new', order);
    return res.status(201).json(order);
  } catch (err) {
    console.error('createOrder error', err);
    return res.status(500).json({ message: (err as Error).message || 'Server error' });
  }
};

export const listOrders = async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json(orders);
  } catch (err) {
    console.error('listOrders error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body as { status: OrderStatus };
    const allowed: OrderStatus[] = ['pending', 'baking', 'ready', 'delivered'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    getIO().emit('order:updated', order);
    return res.json(order);
  } catch (err) {
    console.error('updateOrderStatus error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
