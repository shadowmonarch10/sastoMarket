import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const LINKS = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/payments', label: 'Payments' },
];

export default function AdminLayout() {
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:grid-cols-5">
      <aside className="surface-panel h-fit p-3 md:col-span-1">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.16em] text-crimson">Operations</p>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-crimson text-white' : 'text-charcoal/70 hover:bg-cream hover:text-indigo'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="md:col-span-4">
        <Outlet />
      </div>
    </div>
  );
}
