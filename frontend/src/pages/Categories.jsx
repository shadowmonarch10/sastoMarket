import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import Loading from '../components/Loading';
import ImageWithFallback from '../components/ImageWithFallback';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/categories').then((res) => setCategories(res.data.categories)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-semibold mb-6">All Categories</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {categories.map((c) => (
          <Link key={c.id} to={`/products?category=${c.slug}`} className="group product-card">
            <div className="aspect-[4/3] min-h-[180px] overflow-hidden bg-cream p-4 sm:min-h-[220px]">
              <ImageWithFallback src={c.image} alt={c.name} className="w-full h-full object-contain transition duration-500 group-hover:scale-105" />
            </div>
            <div className="p-6">
              <h3 className="font-display font-semibold text-lg mb-1">{c.name}</h3>
              <p className="text-sm text-charcoal/70 mb-3">{c.description}</p>
              <p className="text-xs text-crimson font-medium">{c.product_count} products →</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
