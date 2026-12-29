import React from 'react';
import Header from './Header';
import Footer from './Footer';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import AssistantWidget from './AssistantWidget';

export default function Layout({ children }) {
  const { cart } = useCart();
  const { user } = useAuth();
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="lattice-border" aria-hidden="true" />
      <main className="flex-1">{children}</main>
      <div className="lattice-border" aria-hidden="true" />
      <Footer />
      <AssistantWidget />
      {user && <nav className="fixed bottom-0 left-0 right-0 z-50 grid grid-cols-5 border-t border-charcoal/10 bg-white/95 px-2 py-2 shadow-2xl backdrop-blur-md md:hidden" aria-label="Mobile navigation">
        <MobileLink to="/" label="Home" icon="⌂" />
        <MobileLink to="/categories" label="Shop" icon="⌕" />
        <MobileLink to="/products" label="Search" icon="⌘" />
        <MobileLink to="/cart" label="Cart" icon="♧" count={cart.itemCount} />
        <MobileLink to="/profile" label="Account" icon="◉" />
      </nav>}
    </div>
  );
}

function MobileLink({ to, label, icon, count }) {
  return <Link to={to} className="relative flex flex-col items-center gap-0.5 text-[10px] font-semibold text-charcoal/70 transition hover:text-crimson">
    <span className="text-lg leading-none">{icon}</span><span>{label}</span>
    {count > 0 && <span className="absolute left-1/2 top-0 -ml-1 rounded-full bg-crimson px-1 text-[9px] text-white">{count}</span>}
  </Link>;
}
