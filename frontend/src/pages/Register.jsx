import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', address: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:py-20">
      <div className="surface-panel p-6 sm:p-8">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-crimson">Start shopping smarter</p>
      <h1 className="mb-1 text-3xl font-bold tracking-tight">Create your account</h1>
      <p className="mb-7 text-sm text-charcoal/70">Join SastoMarket in a few seconds.</p>

      {error && <p className="mb-4 rounded-xl bg-crimson/10 px-3 py-2 text-sm text-crimson">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Full Name" value={form.name} onChange={(v) => update('name', v)} />
        <Field label="Email" type="email" value={form.email} onChange={(v) => update('email', v)} />
        <Field label="Phone (98XXXXXXXX)" value={form.phone} onChange={(v) => update('phone', v)} />
        <Field label="Address" value={form.address} onChange={(v) => update('address', v)} />
        <Field label="Password" type="password" value={form.password} onChange={(v) => update('password', v)} hint="At least 8 characters" />
        <Field label="Confirm Password" type="password" value={form.confirmPassword} onChange={(v) => update('confirmPassword', v)} />
        <button disabled={loading} className="button-primary w-full">
          {loading ? 'Creating account…' : 'Register'}
        </button>
      </form>

      <p className="text-sm text-center mt-6 text-charcoal/70">
        Already have an account? <Link to="/login" className="text-crimson font-medium">Log in</Link>
      </p>
      </div>
    </div>
  );
}

function Field({ label, hint, ...props }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input {...props} required onChange={(e) => props.onChange(e.target.value)} className="field-control" />
      {hint && <p className="mt-1 text-xs text-charcoal/70">{hint}</p>}
    </div>
  );
}
