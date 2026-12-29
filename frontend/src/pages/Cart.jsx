import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatNPR } from '../components/formatPrice';
import EmptyState from '../components/EmptyState';
import ImageWithFallback from '../components/ImageWithFallback';

export default function Cart() {
  const { cart, updateItem, removeItem } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState(null);

  async function handleQtyChange(itemId, qty) {
    if (qty < 1) return;
    try {
      await updateItem(itemId, qty);
    } catch (err) {
      setError(err.message);
    }
  }

  if (cart.items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Browse our catalog and add something you like."
        action={<Link to="/products" className="button-primary inline-flex px-6 py-3">Browse the shelves</Link>}
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-crimson">Your saved shelf</p>
      <h1 className="mb-7 text-3xl font-bold">Shopping cart</h1>
      {error && <p className="mb-4 rounded-md border border-crimson/20 bg-crimson/5 p-3 text-sm text-crimson">{error}</p>}

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4">
          {cart.items.map((item) => {
            const unitPrice = item.discount_price ?? item.price;
            return (
              <div key={item.cart_item_id} className="surface-panel flex gap-4 p-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-cream p-2">
                  <ImageWithFallback src={item.image} alt={item.name} className="h-full w-full object-contain" />
                </div>
                <div className="flex-1">
                  <Link to={`/products/${item.slug}`} className="font-medium hover:text-crimson">{item.name}</Link>
                  <p className="text-sm text-charcoal/70">{formatNPR(unitPrice)} each</p>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center rounded-md border border-charcoal/20 bg-cream/60">
                      <button onClick={() => handleQtyChange(item.cart_item_id, item.quantity - 1)} className="px-2 py-1">−</button>
                      <span className="px-3">{item.quantity}</span>
                      <button onClick={() => handleQtyChange(item.cart_item_id, item.quantity + 1)} disabled={item.quantity >= item.stock} className="px-2 py-1 disabled:opacity-30">+</button>
                    </div>
                    <button onClick={async () => { if (!window.confirm(`Remove ${item.name} from your cart?`)) return; setRemoving(item.cart_item_id); try { await removeItem(item.cart_item_id); } catch (err) { setError(err.message); } finally { setRemoving(null); } }} disabled={removing === item.cart_item_id} className="text-xs text-crimson disabled:opacity-50">{removing === item.cart_item_id ? 'Removing…' : 'Remove'}</button>
                  </div>
                </div>
                <p className="font-semibold text-indigo">{formatNPR(unitPrice * item.quantity)}</p>
              </div>
            );
          })}
        </div>

        <div className="surface-panel h-fit space-y-3 border-indigo/10 p-5 md:sticky md:top-24">
          <h2 className="text-xl font-bold">Order summary</h2>
          <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatNPR(cart.subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Delivery</span><span>{formatNPR(cart.deliveryCharge)}</span></div>
          <div className="border-t border-charcoal/10 pt-3 flex justify-between font-semibold">
            <span>Total</span><span>{formatNPR(cart.total)}</span>
          </div>
          <button onClick={() => navigate('/checkout')} className="button-cta mt-2 w-full py-3">
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
