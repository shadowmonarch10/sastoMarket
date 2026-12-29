import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import client from '../api/client';
import { formatNPR } from '../components/formatPrice';
import Loading from '../components/Loading';

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get(`/orders/${id}`).then((res) => setOrder(res.data.order)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading />;
  if (!order) return <div className="max-w-lg mx-auto px-4 py-20 text-center">Order not found.</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold mb-1">Order {order.order_number}</h1>
      <p className="text-sm text-charcoal/70 mb-6">Placed on {new Date(order.created_at).toLocaleString()}</p>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Card title="Order Status" value={order.order_status} />
        <Card title="Payment Status" value={order.payment_status} />
        <Card title="Payment Method" value={order.payment_method === 'esewa' ? 'eSewa' : 'Cash on Delivery'} />
        <Card title="Total" value={formatNPR(order.total)} />
      </div>

      <div className="surface-panel mb-6 p-5">
        <h2 className="font-semibold mb-2">Shipping To</h2>
        <p className="text-sm">{order.full_name} · {order.phone}</p>
        <p className="text-sm text-charcoal/70">{order.address}{order.city ? `, ${order.city}` : ''}{order.district ? `, ${order.district}` : ''}{order.province ? `, ${order.province}` : ''}</p>
      </div>

      <div className="surface-panel p-5">
        <h2 className="font-semibold mb-3">Items</h2>
        <ul className="space-y-2 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>{item.product_name} × {item.quantity}</span>
              <span>{formatNPR(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Card({ title, value }) {
  return (
    <div className="surface-panel p-4">
      <p className="text-xs text-charcoal/70">{title}</p>
      <p className="font-medium capitalize">{value}</p>
    </div>
  );
}
