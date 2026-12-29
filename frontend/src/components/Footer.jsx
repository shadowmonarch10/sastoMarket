import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-wood text-white">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 text-sm">
        <div>
          <h4 className="font-display font-semibold mb-3 text-white">SastoMarket</h4>
          <p className="text-white/70">Nepal's marketplace for everyday shopping — electronics, fashion, home essentials and more, delivered nationwide.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-white">Customer Service</h4>
          <ul className="space-y-2 text-white/70">
            <li><Link to="/orders" className="hover:text-marigold">Track My Order</Link></li>
            <li><Link to="/contact" className="hover:text-marigold">Contact Us</Link></li>
            <li><Link to="/returns" className="hover:text-marigold">Returns Policy</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-white">Company</h4>
          <ul className="space-y-2 text-white/70">
            <li><Link to="/about" className="hover:text-marigold">About SastoMarket</Link></li>
            <li><Link to="/privacy" className="hover:text-marigold">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-marigold">Terms & Conditions</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/70">
        © {new Date().getFullYear()} SastoMarket. Built for CSC370 — E-Commerce coursework demonstration.
      </div>
    </footer>
  );
}
