import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import { formatNPR } from '../components/formatPrice';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', address: user.address || '' });
  const [message, setMessage] = useState('');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    client.get('/orders/mine').then((res) => setOrders(res.data.orders));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await updateProfile(form);
      setMessage('Profile updated.');
    } catch (err) {
      setMessage(err.message);
    }
  }

  const totalSpent = orders.filter((o) => o.payment_status === 'successful' || o.payment_method === 'cod').reduce((s, o) => s + o.total, 0);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 grid md:grid-cols-2 gap-8">
      <div>
        <h1 className="text-2xl font-semibold mb-6">My Profile</h1>
        {message && <p className="text-sm text-teal mb-3">{message}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-charcoal/20 rounded px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input disabled value={user.email} className="w-full border border-charcoal/20 rounded px-3 py-2 text-sm bg-charcoal/5" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full border border-charcoal/20 rounded px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Address</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full border border-charcoal/20 rounded px-3 py-2 text-sm" />
          </div>
          <button className="bg-indigo text-white font-medium px-5 py-2 rounded-md">Save Changes</button>
        </form>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Account Overview</h2>
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="border border-charcoal/10 rounded-lg p-4">
            <p className="text-xs text-charcoal/70">Total Orders</p>
            <p className="text-xl font-semibold">{orders.length}</p>
          </div>
          <div className="border border-charcoal/10 rounded-lg p-4">
            <p className="text-xs text-charcoal/70">Total Spent</p>
            <p className="text-xl font-semibold">{formatNPR(totalSpent)}</p>
          </div>
        </div>
        <h3 className="font-medium mb-2">Recent Orders</h3>
        <ul className="space-y-2">
          {orders.slice(0, 5).map((o) => (
            <li key={o.id}>
              <Link to={`/orders/${o.id}`} className="flex justify-between text-sm border-b border-charcoal/10 pb-2 hover:text-crimson">
                <span>{o.order_number}</span>
                <span>{formatNPR(o.total)}</span>
              </Link>
            </li>
          ))}
          {orders.length === 0 && <p className="text-sm text-charcoal/70">No orders yet.</p>}
        </ul>
      </div>
    </div>
  );
}
