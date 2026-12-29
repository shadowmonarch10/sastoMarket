import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import client from '../api/client';
import { formatNPR } from '../components/formatPrice';
import Loading from '../components/Loading';
import { trackEvent } from '../api/analytics';

export default function OrderConfirmation() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    client
      .get(`/orders/number/${orderNumber}`)
      .then((res) => {
        setOrder(res.data.order);
        trackEvent('order_success', { orderNumber });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) return <Loading />;
  if (error || !order) return <div className="max-w-lg mx-auto px-4 py-20 text-center">{error || 'Order not found.'}</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="text-center mb-10">
        <div className="w-16 h-16 rounded-full bg-teal/10 text-teal flex items-center justify-center text-3xl mx-auto mb-4">✓</div>
        <h1 className="text-2xl font-display font-semibold mb-2">Order Confirmed!</h1>
        <p className="text-charcoal/70">Thank you for shopping with SastoMarket.</p>
      </div>

      <div className="surface-panel mb-8 space-y-3 p-6">
        <Row label="Order Number" value={order.order_number} />
        <Row label="Payment Status" value={<span className="capitalize">{order.payment_status}</span>} />
        <Row label="Payment Method" value={order.payment_method === 'esewa' ? 'eSewa' : 'Cash on Delivery'} />
        <Row label="Order Amount" value={formatNPR(order.total)} />
        <Row label="Delivery Address" value={order.address} />
        <Row label="Order Date" value={new Date(order.created_at).toLocaleString()} />
      </div>

      <div className="surface-panel mb-8 p-6">
        <h2 className="font-semibold mb-3">Items Ordered</h2>
        <ul className="space-y-2 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>{item.product_name} × {item.quantity}</span>
              <span>{formatNPR(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex gap-4 justify-center">
        <Link to="/orders" className="button-secondary">View My Orders</Link>
        <Link to="/products" className="button-primary">Continue Shopping</Link>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-charcoal/70">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}
