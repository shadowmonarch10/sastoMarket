import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';

export default function Wishlist() {
  const { wishlist } = useWishlist();
  if (!wishlist.length) {
    return <EmptyState title="Your wishlist is empty" description="Save products you want to come back to later." action={<Link to="/products" className="button-primary inline-flex px-6 py-3">Explore products</Link>} />;
  }
  return <div className="mx-auto max-w-7xl px-4 py-10">
    <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-crimson">Saved for later</p>
    <h1 className="mb-7 text-3xl font-bold">Your wishlist</h1>
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">{wishlist.map((product) => <ProductCard key={product.id} product={product} />)}</div>
  </div>;
}
