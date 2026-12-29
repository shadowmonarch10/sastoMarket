import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const navClass = ({ isActive }) => `rounded-lg border-b-2 px-3 py-2 transition hover:bg-cream hover:text-crimson ${isActive ? 'border-crimson text-crimson' : 'border-transparent'}`;

  function onSearch(e) {
    e.preventDefault();
    navigate(`/products?q=${encodeURIComponent(query)}`);
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-charcoal/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link to="/" className="brand-link flex items-center gap-2 shrink-0">
          <span className="font-display text-2xl font-bold tracking-tight text-indigo">Sasto<span className="text-crimson">Market</span></span>
        </Link>

        <form onSubmit={onSearch} className="hidden lg:flex flex-1 max-w-md">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="text"
            placeholder="Search for products, brands and categories"
            className="w-full rounded-l-xl border border-charcoal/15 bg-cream/40 px-3 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-marigold"
          />
          <button type="submit" className="rounded-r-xl bg-indigo px-4 text-sm font-medium text-white transition hover:bg-indigo-dark">
            Search
          </button>
        </form>

        <nav className="ml-auto hidden items-center gap-1 text-sm font-medium lg:flex">
          <NavLink to="/" end className={navClass}>Home</NavLink>
          <NavLink to="/categories" className={navClass}>Categories</NavLink>
          <NavLink to="/products" className={navClass}>Products</NavLink>
          <Link to="/cart" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 transition hover:bg-cream hover:text-crimson">
            Cart
            {cart.itemCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-crimson px-1 text-[10px] text-white">
                {cart.itemCount}
              </span>
            )}
          </Link>
          {user ? (
            <div className="relative">
              <button onClick={() => setAccountOpen((open) => !open)} aria-expanded={accountOpen} aria-haspopup="menu" className="flex items-center gap-2 rounded-full border border-indigo/15 bg-cream px-2 py-1.5 text-sm font-semibold text-indigo transition hover:border-crimson/40">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-crimson text-xs text-white">{user.name.charAt(0).toUpperCase()}</span>
                <span className="max-w-20 truncate">{user.name.split(' ')[0]}</span><span aria-hidden="true" className="text-xs">⌄</span>
              </button>
              {accountOpen && <div role="menu" className="absolute right-0 top-12 w-48 rounded-lg border border-charcoal/10 bg-white p-2 text-sm shadow-xl">
                <Link to="/profile" role="menuitem" onClick={() => setAccountOpen(false)} className="block rounded px-3 py-2 hover:bg-cream">My Profile</Link>
                <Link to="/orders" role="menuitem" onClick={() => setAccountOpen(false)} className="block rounded px-3 py-2 hover:bg-cream">My Orders</Link>
                <Link to="/wishlist" role="menuitem" onClick={() => setAccountOpen(false)} className="block rounded px-3 py-2 hover:bg-cream">Wishlist</Link>
                {user.role === 'admin' && <Link to="/admin" role="menuitem" onClick={() => setAccountOpen(false)} className="block rounded px-3 py-2 hover:bg-cream">Admin Dashboard</Link>}
                <div className="my-1 border-t border-charcoal/10" />
                <button role="menuitem" onClick={() => { logout(); setAccountOpen(false); }} className="block w-full rounded px-3 py-2 text-left text-crimson hover:bg-cream">Logout</button>
              </div>}
            </div>
          ) : (
            <Link to="/login" className="button-primary ml-2 px-4 py-2">
              Login
            </Link>
          )}
        </nav>

        <button className="ml-auto rounded-lg p-2 text-indigo transition hover:bg-cream lg:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu">
          <span className="text-2xl">☰</span>
        </button>
      </div>

      {menuOpen && (
        <div className="flex flex-col gap-3 border-t border-charcoal/10 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={onSearch} className="flex">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="text"
              placeholder="Search products"
              className="w-full rounded-l-xl border border-charcoal/15 bg-cream/40 px-3 py-2.5 text-sm"
            />
            <button type="submit" className="rounded-r-xl bg-indigo px-3 text-sm text-white">Go</button>
          </form>
          <NavLink to="/" end onClick={() => setMenuOpen(false)} className={({ isActive }) => `w-fit border-b-2 py-1 ${isActive ? 'border-crimson text-crimson' : 'border-transparent'}`}>Home</NavLink>
          <NavLink to="/categories" onClick={() => setMenuOpen(false)} className={({ isActive }) => `w-fit border-b-2 py-1 ${isActive ? 'border-crimson text-crimson' : 'border-transparent'}`}>Categories</NavLink>
          <NavLink to="/products" onClick={() => setMenuOpen(false)} className={({ isActive }) => `w-fit border-b-2 py-1 ${isActive ? 'border-crimson text-crimson' : 'border-transparent'}`}>Products</NavLink>
          <Link to="/cart" onClick={() => setMenuOpen(false)}>Cart ({cart.itemCount})</Link>
          {user ? (
            <>
              <div className="border-t border-charcoal/10 pt-3 text-xs font-semibold uppercase tracking-wider text-charcoal/70">Account</div>
              <Link to="/profile" onClick={() => setMenuOpen(false)}>My Profile</Link>
              <Link to="/orders" onClick={() => setMenuOpen(false)}>My Orders</Link>
              <Link to="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist</Link>
              {user.role === 'admin' && <Link to="/admin" onClick={() => setMenuOpen(false)}>Admin Dashboard</Link>}
              <button onClick={() => { logout(); setMenuOpen(false); }} className="text-left text-crimson">Logout</button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)} className="text-crimson font-medium">Login / Register</Link>
          )}
        </div>
      )}
    </header>
  );
}
