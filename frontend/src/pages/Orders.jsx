import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import { formatNPR } from '../components/formatPrice';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';

const STATUS_COLORS = {
  pending: 'bg-brass/20 text-wood',
  confirmed: 'bg-wood/10 text-wood',
  processing: 'bg-wood/10 text-wood',
  shipped: 'bg-teal/10 text-teal',
  delivered: 'bg-teal/10 text-teal',
  cancelled: 'bg-crimson/10 text-crimson',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/orders/mine').then((res) => setOrders(res.data.orders)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (orders.length === 0) {
    return <EmptyState title="No orders yet" description="Your order history will show up here." action={<Link to="/products" className="button-primary">Start Shopping</Link>} />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-crimson">Your trail of parcels</p><h1 className="mb-6 text-3xl font-bold">My Orders</h1>
      <div className="space-y-4">
        {orders.map((o) => (
          <Link key={o.id} to={`/orders/${o.id}`} className="surface-panel block p-4 transition hover:-translate-y-0.5 hover:border-crimson/35 hover:shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">{o.order_number}</p>
                <p className="text-xs text-charcoal/70">{new Date(o.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded-full capitalize ${STATUS_COLORS[o.order_status] || ''}`}>{o.order_status}</span>
                <span className="font-semibold">{formatNPR(o.total)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
