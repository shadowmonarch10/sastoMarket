import React, { useEffect, useState } from 'react';
import client from '../../api/client';
import { formatNPR } from '../../components/formatPrice';
import Loading from '../../components/Loading';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [q, setQ] = useState('');
  const [expanded, setExpanded] = useState(null);

  function load() {
    setLoading(true);
    client.get('/orders/admin/all', { params: { status: statusFilter, q } }).then((res) => setOrders(res.data.orders)).finally(() => setLoading(false));
  }
  useEffect(load, [statusFilter]);

  async function updateStatus(id, status) {
    await client.put(`/orders/admin/${id}/status`, { status });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Orders</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} placeholder="Search order # or customer" className="field-control min-w-[200px] flex-1" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="field-control w-auto">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? <Loading /> : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="surface-panel p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 cursor-pointer" onClick={() => setExpanded(expanded === o.id ? null : o.id)}>
                <div>
                  <p className="font-medium">{o.order_number} — {o.full_name}</p>
                  <p className="text-xs text-charcoal/70">{new Date(o.created_at).toLocaleString()} · {o.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs capitalize">{o.payment_status} payment</span>
                  <span className="font-semibold">{formatNPR(o.total)}</span>
                  <select
                    value={o.order_status}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => updateStatus(o.id, e.target.value)}
                    className="field-control w-auto px-2 py-1 text-xs capitalize"
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              {expanded === o.id && (
                <div className="mt-3 pt-3 border-t border-charcoal/10 text-sm text-charcoal/70">
                  <p>{o.address}{o.city ? `, ${o.city}` : ''}{o.province ? `, ${o.province}` : ''}</p>
                  <p>Payment method: {o.payment_method === 'esewa' ? 'eSewa' : 'Cash on Delivery'}</p>
                </div>
              )}
            </div>
          ))}
          {orders.length === 0 && <p className="text-charcoal/70 text-sm">No orders match this filter.</p>}
        </div>
      )}
    </div>
  );
}
