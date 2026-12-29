import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <h1 className="text-4xl font-display font-bold mb-3">404</h1>
      <p className="text-charcoal/70 mb-6">We couldn't find the page you were looking for.</p>
      <Link to="/" className="bg-marigold text-indigo-dark font-semibold px-6 py-2.5 rounded-md">Back to Home</Link>
    </div>
  );
}
