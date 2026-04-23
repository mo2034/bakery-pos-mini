import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/database';
import { User } from './models/User';
import { Product } from './models/Product';
import { Order } from './models/Order';

const seed = async () => {
  await connectDB();

  console.log('🧹 Cleaning existing collections...');
  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Order.deleteMany({})]);

  console.log('👥 Creating users...');
  const passHash = await bcrypt.hash('123456', 10);
  await User.insertMany([
    { username: 'cashier', password: passHash, role: 'cashier' },
    { username: 'baker', password: passHash, role: 'baker' },
  ]);

  console.log('🍞 Creating products...');
  await Product.insertMany([
    { name: 'كرواسون', price: 15, category: 'معجنات', emoji: '🥐', available: true },
    { name: 'كيك شوكولاتة', price: 60, category: 'حلويات', emoji: '🍰', available: true },
    { name: 'دونات', price: 10, category: 'حلويات', emoji: '🍩', available: true },
    { name: 'خبز فرنسي', price: 8, category: 'خبز', emoji: '🥖', available: true },
  ]);

  console.log('✅ Seed complete!');
  console.log('   Login: cashier / 123456  (role: cashier)');
  console.log('   Login: baker   / 123456  (role: baker)');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
