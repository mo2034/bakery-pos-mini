import { useEffect, useState } from 'react';
import Topbar from '../components/Topbar';
import { api } from '../lib/api';
import { getSocket } from '../lib/socket';
import type { Order, OrderStatus } from '../types';

const STATUS_FLOW: Record<OrderStatus, { next: OrderStatus | null; label: string; color: string }> = {
  pending: { next: 'preparing', label: 'بدء التحضير', color: 'bg-yellow-200 text-yellow-800' },
  preparing: { next: 'ready', label: 'جاهز', color: 'bg-blue-200 text-blue-800' },
  ready: { next: 'done', label: 'تم التسليم', color: 'bg-green-200 text-green-800' },
  done: { next: null, label: 'منتهي', color: 'bg-gray-200 text-gray-700' },
};

const STATUS_AR: Record<OrderStatus, string> = {
  pending: 'قيد الانتظار',
  preparing: 'قيد التحضير',
  ready: 'جاهز',
  done: 'منتهي',
};

export default function Kitchen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<Order[]>('/orders')
      .then((r) => setOrders(r.data))
      .finally(() => setLoading(false));

    const s = getSocket();
    const onNew = (o: Order) => setOrders((prev) => [o, ...prev.filter((p) => p._id !== o._id)]);
    const onUpd = (o: Order) => setOrders((prev) => prev.map((p) => (p._id === o._id ? o : p)));
    s.on('order:new', onNew);
    s.on('order:updated', onUpd);
    return () => {
      s.off('order:new', onNew);
      s.off('order:updated', onUpd);
    };
  }, []);

  const advance = async (o: Order) => {
    const next = STATUS_FLOW[o.status].next;
    if (!next) return;
    try {
      const { data } = await api.patch<Order>(`/orders/${o._id}/status`, { status: next });
      setOrders((prev) => prev.map((p) => (p._id === data._id ? data : p)));
    } catch {
      // socket update will reconcile
    }
  };

  const active = orders.filter((o) => o.status !== 'done');
  const done = orders.filter((o) => o.status === 'done');

  return (
    <div className="flex h-full flex-col">
      <Topbar title="المطبخ - الفرّان" />

      <div className="flex-1 overflow-auto p-4">
        {loading ? (
          <div className="text-bakery-500">جاري التحميل...</div>
        ) : (
          <>
            <h2 className="mb-3 text-lg font-bold text-bakery-700">
              الطلبات النشطة ({active.length})
            </h2>
            {active.length === 0 ? (
              <div className="rounded bg-white p-6 text-center text-bakery-400 shadow">
                لا توجد طلبات حالياً
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {active.map((o) => (
                  <div key={o._id} className="rounded-xl bg-white p-4 shadow">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-bakery-700">
                        طلب #{o.orderNumber}
                      </span>
                      <span className={`rounded px-2 py-1 text-xs font-semibold ${STATUS_FLOW[o.status].color}`}>
                        {STATUS_AR[o.status]}
                      </span>
                    </div>
                    <ul className="my-3 space-y-1 text-sm text-bakery-700">
                      {o.items.map((it, i) => (
                        <li key={i} className="flex justify-between">
                          <span>{it.name}</span>
                          <span className="font-bold">× {it.quantity}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="text-xs text-bakery-500">
                      الإجمالي: {o.total.toFixed(2)} ₪
                    </div>
                    {STATUS_FLOW[o.status].next && (
                      <button
                        onClick={() => advance(o)}
                        className="mt-3 w-full rounded bg-bakery-600 py-2 font-bold text-white hover:bg-bakery-700"
                      >
                        {STATUS_FLOW[o.status].label}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {done.length > 0 && (
              <details className="mt-6">
                <summary className="cursor-pointer text-sm font-semibold text-bakery-500">
                  المنتهية ({done.length})
                </summary>
                <ul className="mt-2 space-y-1 text-sm text-bakery-500">
                  {done.slice(0, 20).map((o) => (
                    <li key={o._id} className="rounded bg-white px-3 py-2 shadow-sm">
                      #{o.orderNumber} — {o.total.toFixed(2)} ₪
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </>
        )}
      </div>
    </div>
  );
}
