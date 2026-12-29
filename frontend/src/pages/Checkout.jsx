import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatNPR } from '../components/formatPrice';
import { trackEvent } from '../api/analytics';

const PROVINCES = ['Koshi', 'Madhesh', 'Bagmati', 'Gandaki', 'Lumbini', 'Karnali', 'Sudurpashchim'];

export default function Checkout() {
  const { cart, refresh } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    province: '',
    district: '',
    city: '',
    address: user?.address || '',
    postalCode: '',
    paymentMethod: 'esewa',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [esewaForm, setEsewaForm] = useState(null); // { action, fields, simulation, orderNumber }

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const orderRes = await client.post('/orders', form);
      const order = orderRes.data.order;
      trackEvent('checkout_started', { orderId: order.id, paymentMethod: form.paymentMethod });

      if (form.paymentMethod === 'cod') {
        await refresh();
        navigate(`/order-confirmation/${order.order_number}`);
        return;
      }

      // eSewa: build the signed payment form for this order.
      const payRes = await client.post('/payments/esewa/initiate', { orderId: order.id });
      await refresh();
      setEsewaForm({ ...payRes.data, orderNumber: order.order_number });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSimulate(outcome) {
    setSubmitting(true);
    try {
      const res = await client.post('/payments/esewa/simulate', {
        transaction_uuid: esewaForm.fields.transaction_uuid,
        total_amount: esewaForm.fields.total_amount,
        outcome,
      });
      navigate(res.data.redirect);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // Real eSewa sandbox: submit a genuine HTML form so the browser POSTs to eSewa's hosted page.
  if (esewaForm && !esewaForm.simulation) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <div className="mx-auto mb-5 flex h-14 w-24 items-center justify-center rounded-md bg-[#59B846] text-xl font-bold text-white">eSewa</div>
        <h1 className="mb-3 text-2xl font-bold">Redirecting to eSewa…</h1>
        <p className="text-charcoal/70 mb-6">Please wait while we take you to eSewa's secure payment page.</p>
        <form id="esewa-form" action={esewaForm.action} method="POST">
          {Object.entries(esewaForm.fields).map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
        </form>
        <script dangerouslySetInnerHTML={{ __html: `document.getElementById('esewa-form').submit();` }} />
      </div>
    );
  }

  // Simulation mode: no real gateway reachable, so we let the user choose the outcome explicitly.
  if (esewaForm && esewaForm.simulation) {
    return (
      <div className="surface-panel mx-auto mt-10 max-w-md border-marigold/50 bg-marigold/10 px-4 py-12 text-center">
        <p className="uppercase text-xs font-semibold text-marigold-dark mb-2">eSewa Test / Simulation Mode</p>
        <h1 className="text-xl font-semibold mb-3">Simulated eSewa Checkout</h1>
        <p className="text-charcoal/70 mb-6 text-sm">
          No real transaction is being made. This screen stands in for eSewa's hosted payment page because
          ESEWA_SIMULATION_MODE is enabled on the server. Choose an outcome to continue the demo.
        </p>
        <div className="mx-auto mb-6 flex w-fit items-center gap-3 rounded-lg bg-white px-4 py-3 shadow-sm"><span className="font-bold text-[#338f2f]">eSewa</span><span className="font-semibold">{formatNPR(esewaForm.fields.total_amount)}</span></div>
        <div className="flex flex-col gap-3">
          <button disabled={submitting} onClick={() => handleSimulate('success')} className="button-primary py-3">
            Simulate Successful Payment
          </button>
          <button disabled={submitting} onClick={() => handleSimulate('fail')} className="button-secondary border-crimson py-3 text-crimson hover:bg-crimson">
            Simulate Failed Payment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-crimson">Almost there</p>
      <h1 className="mb-7 text-3xl font-bold">Checkout</h1>
      <div className="mb-8 grid grid-cols-3 gap-2 text-center text-xs font-semibold text-charcoal/70">
        {['Cart', 'Delivery', 'Payment'].map((step, index) => <div key={step} className="relative"><div className={`mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full ${index === 0 ? 'bg-indigo text-white' : 'bg-cream border border-charcoal/15'}`}>{index + 1}</div><span>{step}</span></div>)}
      </div>
      {error && <p className="mb-4 rounded-md border border-crimson/20 bg-crimson/5 p-3 text-sm text-crimson">{error}</p>}

      <div className="grid md:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="md:col-span-2 space-y-6">
          <fieldset className="surface-panel p-5">
            <legend className="font-semibold px-1">Customer Information</legend>
            <div className="grid sm:grid-cols-2 gap-4 mt-2">
              <Input label="Full Name" required value={form.fullName} onChange={(v) => update('fullName', v)} />
              <Input label="Phone" required value={form.phone} onChange={(v) => update('phone', v)} />
              <Input label="Email" type="email" required value={form.email} onChange={(v) => update('email', v)} className="sm:col-span-2" />
            </div>
          </fieldset>

          <fieldset className="surface-panel p-5">
            <legend className="font-semibold px-1">Shipping Information</legend>
            <div className="grid sm:grid-cols-2 gap-4 mt-2">
              <div>
                <label className="block text-sm font-medium mb-1">Province</label>
                <select value={form.province} onChange={(e) => update('province', e.target.value)} className="field-control">
                  <option value="">Select province</option>
                  {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <Input label="District" value={form.district} onChange={(v) => update('district', v)} />
              <Input label="City" value={form.city} onChange={(v) => update('city', v)} />
              <Input label="Postal Code" value={form.postalCode} onChange={(v) => update('postalCode', v)} />
              <Input label="Address" required value={form.address} onChange={(v) => update('address', v)} className="sm:col-span-2" />
            </div>
          </fieldset>

          <fieldset className="surface-panel p-5">
            <legend className="font-semibold px-1">Payment Method</legend>
            <div className="space-y-2 mt-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="pm" checked={form.paymentMethod === 'esewa'} onChange={() => update('paymentMethod', 'esewa')} />
                eSewa
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="pm" checked={form.paymentMethod === 'cod'} onChange={() => update('paymentMethod', 'cod')} />
                Cash on Delivery
              </label>
            </div>
          </fieldset>

          <button disabled={submitting} className="button-cta w-full py-3">
            {submitting ? 'Processing…' : form.paymentMethod === 'esewa' ? 'Proceed to eSewa Payment' : 'Place Order'}
          </button>
        </form>

        <div className="surface-panel h-fit space-y-3 border-indigo/10 p-5 md:sticky md:top-24">
          <h2 className="text-xl font-bold">Order summary</h2>
          {cart.items.map((item) => (
            <div key={item.cart_item_id} className="flex justify-between text-sm">
              <span>{item.name} × {item.quantity}</span>
              <span>{formatNPR((item.discount_price ?? item.price) * item.quantity)}</span>
            </div>
          ))}
          <div className="border-t border-charcoal/10 pt-3 flex justify-between text-sm"><span>Subtotal</span><span>{formatNPR(cart.subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Delivery</span><span>{formatNPR(cart.deliveryCharge)}</span></div>
          <div className="border-t border-charcoal/10 pt-3 flex justify-between font-semibold"><span>Total</span><span>{formatNPR(cart.total)}</span></div>
        </div>
      </div>
    </div>
  );
}

function Input({ label, className = '', ...props }) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input
        {...props}
        onChange={(e) => props.onChange(e.target.value)}
        className="field-control"
      />
    </div>
  );
}
