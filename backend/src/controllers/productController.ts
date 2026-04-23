import { Request, Response } from 'express';
import { Product } from '../models/Product';

export const listProducts = async (_req: Request, res: Response) => {
  try {
    const products = await Product.find({ available: true }).sort({ category: 1, name: 1 });
    return res.json(products);
  } catch (err) {
    console.error('listProducts error', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
