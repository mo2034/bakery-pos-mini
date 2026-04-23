import { useEffect, useMemo, useState } from 'react';
import Topbar from '../components/Topbar';
import { api } from '../lib/api';
import type { CartItem, Order, Product } from '../types';

const TAX_RATE = 0.17;

export default function POS() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Product[]>('/products')
      .then((r) => setProducts(r.data))
      .catch(() => setError('فشل تحميل المنتجات'))
      .finally(() => setLoading(false));
  }, []);

  const addToCart = (p: Product) => {
    setCart((c) => {
      const ex = c.find((it) => it.product._id === p._id);
      if (ex) return c.map((it) => (it.product._id === p._id ? { ...it, quantity: it.quantity + 1 } : it));
      return [...c, { product: p, quantity: 1 }];
    });
  };

  const changeQty = (id: string, delta: number) => {
    setCart((c) =>
      c
        .map((it) => (it.product._id === id ? { ...it, quantity: it.quantity + delta } : it))
        .filter((it) => it.quantity > 0)
    );
  };

  const removeItem = (id: string) =>
    setCart((c) => c.filter((it) => it.product._id !== id));

  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, it) => s + it.product.price * it.quantity, 0);
    const tax = +(subtotal * TAX_RATE).toFixed(2);
    const total = +(subtotal + tax).toFixed(2);
    return { subtotal, tax, total };
  }, [cart]);

  const submitOrder = async () => {
    if (cart.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const body = {
        items: cart.map((it) => ({ productId: it.product._id, quantity: it.quantity })),
      };
      const { data } = await api.post<Order>('/orders', body);
      setLastOrder(data);
      setCart([]);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'فشل إرسال الطلب');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <Topbar title="نقطة البيع - الكاشير" />

      <div className="grid flex-1 grid-cols-1 gap-4 overflow-hidden p-4 md:grid-cols-3">
        <section className="md:col-span-2 overflow-auto">
          <h2 className="mb-3 text-lg font-bold text-bakery-700">المنتجات</h2>
          {loading ? (
            <div className="text-bakery-500">جاري التحميل...</div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((p) => (
                <button
                  key={p._id}
                  onClick={() => addToCart(p)}
                  className="rounded-xl bg-white p-4 text-center shadow transition hover:shadow-lg active:scale-95"
                >
                  <div className="text-4xl">{p.emoji ?? '🧁'}</div>
                  <div className="mt-2 font-semibold text-bakery-700">{p.name}</div>
                  <div className="text-sm text-bakery-500">{p.price} ₪</div>
                </button>
              ))}
            </div>
          )}
        </section>

        <aside className="flex flex-col overflow-hidden rounded-xl bg-white p-4 shadow">
          <h2 className="mb-3 text-lg font-bold text-bakery-700">السلة</h2>
          <div className="flex-1 overflow-auto">
            {cart.length === 0 ? (
              <div className="text-sm text-bakery-400">السلة فارغة</div>
            ) : (
              <ul className="space-y-2">
                {cart.map((it) => (
                  <li key={it.product._id} className="flex items-center justify-between rounded bg-bakery-50 p-2">
                    <div className="flex-1">
                      <div className="font-semibold text-bakery-700">{it.product.name}</div>
                      <div className="text-xs text-bakery-500">{it.product.price} × {it.quantity}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => changeQty(it.product._id, -1)} className="h-7 w-7 rounded bg-bakery-200 font-bold">-</button>
                      <span className="w-6 text-center">{it.quantity}</span>
                      <button onClick={() => changeQty(it.product._id, +1)} className="h-7 w-7 rounded bg-bakery-200 font-bold">+</button>
                      <button onClick={() => removeItem(it.product._id)} className="ms-1 h-7 w-7 rounded bg-red-200 text-red-700">×</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-3 border-t border-bakery-100 pt-3 text-sm">
            <div className="flex justify-between"><span>المجموع</span><span>{totals.subtotal.toFixed(2)} ₪</span></div>
            <div className="flex justify-between"><span>الضريبة (17%)</span><span>{totals.tax.toFixed(2)} ₪</span></div>
            <div className="mt-1 flex justify-between text-lg font-bold text-bakery-700"><span>الإجمالي</span><span>{totals.total.toFixed(2)} ₪</span></div>
          </div>

          {error && <div className="mt-2 rounded bg-red-100 p-2 text-xs text-red-700">{error}</div>}
          {lastOrder && (
            <div className="mt-2 rounded bg-green-100 p-2 text-xs text-green-800">
              ✅ تم إنشاء الطلب #{lastOrder.orderNumber} (الإجمالي {lastOrder.total} ₪)
            </div>
          )}

          <button
            onClick={submitOrder}
            disabled={cart.length === 0 || submitting}
            className="mt-3 rounded bg-bakery-600 py-2 font-bold text-white hover:bg-bakery-700 disabled:opacity-50"
          >
            {submitting ? 'جاري الإرسال...' : 'إرسال الطلب'}
          </button>
        </aside>
      </div>
    </div>
  );
}
