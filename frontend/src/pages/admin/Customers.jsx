import React, { useEffect, useState } from 'react';
import client from '../../api/client';
import { formatNPR } from '../../components/formatPrice';
import Loading from '../../components/Loading';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/admin/customers').then((res) => setCustomers(res.data.customers)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Customers</h1>
      <div className="table-shell">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left border-b border-charcoal/10 text-charcoal/70">
              <th className="py-2">Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Total Spent</th><th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="border-b border-charcoal/5">
                <td className="py-2">{c.name}</td>
                <td>{c.email}</td>
                <td>{c.phone}</td>
                <td>{c.order_count}</td>
                <td>{formatNPR(c.total_spent)}</td>
                <td>{new Date(c.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
