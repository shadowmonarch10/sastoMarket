import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';

const REASON_COPY = {
  'signature-mismatch': 'We could not verify the payment signature from eSewa.',
  'not-complete': 'eSewa reported that this transaction was not completed.',
  'simulated-failure': 'You chose to simulate a failed payment.',
  cancelled: 'The payment was cancelled.',
  'order-not-found': 'We could not find this order.',
  'no-payment-record': 'No payment record was found for this order.',
};

export default function OrderFailed() {
  const [params] = useSearchParams();
  const order = params.get('order');
  const reason = params.get('reason');

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-crimson/10 text-crimson flex items-center justify-center text-3xl mx-auto mb-4">✕</div>
      <h1 className="text-2xl font-display font-semibold mb-2">Payment Not Completed</h1>
      <p className="text-charcoal/70 mb-1">{REASON_COPY[reason] || 'Something went wrong with your payment.'}</p>
      {order && <p className="text-sm text-charcoal/70 mb-6">Order reference: {order}</p>}
      <div className="flex gap-4 justify-center mt-6">
        <Link to="/cart" className="border-2 border-indigo text-indigo font-semibold px-6 py-2.5 rounded-md">Back to Cart</Link>
        <Link to="/products" className="bg-marigold text-indigo-dark font-semibold px-6 py-2.5 rounded-md">Continue Shopping</Link>
      </div>
    </div>
  );
}
