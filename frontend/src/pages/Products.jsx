import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import client from '../api/client';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';

const SORT_OPTIONS = [
  { value: '', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'popularity', label: 'Popularity' },
  { value: 'rating', label: 'Rating' },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [ratingDraft, setRatingDraft] = useState('');

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const inStock = searchParams.get('inStock') || '';
  const onSale = searchParams.get('onSale') || '';
  const rating = searchParams.get('rating') || searchParams.get('minRating') || '';

  useEffect(() => {
    setRatingDraft(rating);
  }, [rating]);

  useEffect(() => {
    client.get('/categories').then((res) => setCategories(res.data.categories));
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    const params = { q, category, sort, minPrice, maxPrice, inStock, onSale, rating, limit: 24 };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);
    client
      .get('/products', { params })
      .then((res) => {
        setProducts(res.data.products);
        setTotal(res.data.total);
      })
      .finally(() => setLoading(false));
  }, [q, category, sort, minPrice, maxPrice, inStock, onSale, rating]);

  useEffect(() => { load(); }, [load]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (key === 'rating') next.delete('minRating');
    if (value) next.set(key, value); else next.delete(key);
    setSearchParams(next);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid md:grid-cols-4 gap-8">
      <aside className="md:col-span-1 space-y-4">
        <div className="surface-panel p-4">
          <h3 className="mb-3 text-sm font-semibold">Category</h3>
          <div className="space-y-1 text-sm">
            <button onClick={() => updateParam('category', '')} className={`block ${!category ? 'text-crimson font-medium' : 'text-charcoal/70'}`}>All</button>
            {categories.map((c) => (
              <button key={c.id} onClick={() => updateParam('category', c.slug)} className={`block ${category === c.slug ? 'text-crimson font-medium' : 'text-charcoal/70'}`}>
                {c.name}
              </button>
            ))}
          </div>
        </div>
        <div className="surface-panel p-4">
          <h3 className="mb-3 text-sm font-semibold">Price Range (NPR)</h3>
          <div className="flex gap-2">
            <input type="number" placeholder="Min" defaultValue={minPrice} onBlur={(e) => updateParam('minPrice', e.target.value)} className="field-control w-1/2 px-2 py-1" />
            <input type="number" placeholder="Max" defaultValue={maxPrice} onBlur={(e) => updateParam('maxPrice', e.target.value)} className="field-control w-1/2 px-2 py-1" />
          </div>
        </div>
        <div className="surface-panel p-4">
          <h3 className="mb-3 text-sm font-semibold">Rating</h3>
          <div>
            <select value={ratingDraft} onChange={(e) => setRatingDraft(e.target.value)} className="field-control bg-white">
              <option value="">All ratings</option>
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} star{value !== 1 ? 's' : ''} &amp; up</option>)}
            </select>
            <div className="mt-4 flex flex-col gap-3">
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={onSale === 'true'} onChange={(e) => updateParam('onSale', e.target.checked ? 'true' : '')} />
                On sale
              </label>
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={inStock === 'true'} onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')} />
                In stock only
              </label>
            </div>
            <button type="button" onClick={() => updateParam('rating', ratingDraft)} className="button-primary mt-3 w-full px-3 py-2 text-sm">
              Apply filters
            </button>
          </div>
        </div>
      </aside>

      <div className="md:col-span-3">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-charcoal/70">{total} product{total !== 1 ? 's' : ''} found{q ? ` for "${q}"` : ''}</p>
            {rating && <p className="mt-1 text-xs font-medium text-indigo">Rating: {rating} star{rating !== '1' ? 's' : ''} &amp; up</p>}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-md border border-charcoal/15 bg-white p-1" aria-label="Product layout">
              <button type="button" onClick={() => setViewMode('grid')} aria-label="Grid view" title="Grid view" className={`rounded px-2 py-1 text-lg leading-none ${viewMode === 'grid' ? 'bg-indigo text-white' : 'text-charcoal/70'}`}>▦</button>
              <button type="button" onClick={() => setViewMode('list')} aria-label="List view" title="List view" className={`rounded px-2 py-1 text-lg leading-none ${viewMode === 'list' ? 'bg-indigo text-white' : 'text-charcoal/70'}`}>☷</button>
            </div>
            <select value={sort} onChange={(e) => updateParam('sort', e.target.value)} className="field-control w-auto bg-white px-3 py-1.5">
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <Loading />
        ) : products.length === 0 ? (
          <EmptyState title="No products found" description="Try adjusting your search or filters." />
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-4 sm:grid-cols-3' : 'space-y-3'}>
            {products.map((p) => <ProductCard key={p.id} product={p} variant={viewMode} />)}
          </div>
        )}
      </div>
    </div>
  );
}
