import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(location.state?.from?.pathname || (user.role === 'admin' ? '/admin' : '/'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
      <div className="surface-panel p-6 sm:p-8">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-crimson">Welcome back</p>
      <h1 className="mb-1 text-3xl font-bold tracking-tight">Your shelf is waiting.</h1>
      <p className="mb-7 text-sm text-charcoal/70">Log in to your SastoMarket account.</p>

      {error && <p className="mb-4 rounded-xl bg-crimson/10 px-3 py-2 text-sm text-crimson">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field-control" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Password</label>
          <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="field-control" />
        </div>
        <button disabled={loading} className="button-primary w-full">
          {loading ? 'Logging in…' : 'Log In'}
        </button>
      </form>

      <p className="text-sm text-center mt-6 text-charcoal/70">
        New to SastoMarket? <Link to="/register" className="text-crimson font-medium">Create an account</Link>
      </p>

      <div className="mt-8 rounded-xl border border-indigo/10 bg-cream/60 p-4 text-xs text-charcoal/70">
        <p className="font-semibold mb-1">Demo accounts</p>
        <p>Customer: customer@sastomarket.com / Demo@1234</p>
        <p>Admin: admin@sastomarket.com / Demo@1234</p>
      </div></div>
    </div>
  );
}
