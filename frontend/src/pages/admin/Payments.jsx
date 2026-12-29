import React, { useEffect, useState } from 'react';
import client from '../../api/client';
import { formatNPR } from '../../components/formatPrice';
import Loading from '../../components/Loading';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/admin/payments').then((res) => setPayments(res.data.payments)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Payments</h1>
      <div className="table-shell">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left border-b border-charcoal/10 text-charcoal/70">
              <th className="py-2">Order</th><th>Customer</th><th>Method</th><th>Amount</th><th>Status</th><th>Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-b border-charcoal/5">
                <td className="py-2">{p.order_number}</td>
                <td>{p.full_name}</td>
                <td className="uppercase text-xs">{p.payment_method}</td>
                <td>{formatNPR(p.amount)}</td>
                <td className="capitalize">{p.status}</td>
                <td>{new Date(p.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
