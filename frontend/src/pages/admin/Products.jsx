import React, { useEffect, useState } from 'react';
import client from '../../api/client';
import { formatNPR } from '../../components/formatPrice';
import Loading from '../../components/Loading';

const EMPTY_FORM = { name: '', description: '', price: '', discountPrice: '', categoryId: '', stock: '', image: '', isFeatured: false };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // product id or 'new'
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  function load() {
    setLoading(true);
    Promise.all([client.get('/products/admin/all'), client.get('/categories')])
      .then(([p, c]) => {
        setProducts(p.data.products);
        setCategories(c.data.categories);
      })
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function startEdit(product) {
    setEditing(product.id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      discountPrice: product.discount_price || '',
      categoryId: product.category_id,
      stock: product.stock,
      image: product.image,
      isFeatured: !!product.is_featured,
    });
  }

  function startNew() {
    setEditing('new');
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id || '' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, price: Number(form.price), discountPrice: form.discountPrice ? Number(form.discountPrice) : null, stock: Number(form.stock), categoryId: Number(form.categoryId) };
      if (editing === 'new') {
        await client.post('/products', payload);
      } else {
        await client.put(`/products/${editing}`, payload);
      }
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await client.delete(`/products/${id}`);
      setConfirmDeleteId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loading />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Products</h1>
        <button onClick={startNew} className="rounded-md bg-indigo px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-light">+ Add Product</button>
      </div>

      {error && <p className="text-crimson text-sm mb-4">{error}</p>}

      {editing && (
        <form onSubmit={handleSubmit} className="surface-panel mb-6 grid gap-4 p-5 sm:grid-cols-2">
          <h2 className="sm:col-span-2 font-semibold">{editing === 'new' ? 'Add Product' : 'Edit Product'}</h2>
          <TextField label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="field-control">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <TextField label="Price (NPR)" type="number" value={form.price} onChange={(v) => setForm({ ...form, price: v })} required />
          <TextField label="Discount Price (optional)" type="number" value={form.discountPrice} onChange={(v) => setForm({ ...form, discountPrice: v })} />
          <TextField label="Stock" type="number" value={form.stock} onChange={(v) => setForm({ ...form, stock: v })} required />
          <TextField label="Image URL" value={form.image} onChange={(v) => setForm({ ...form, image: v })} />
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="field-control h-20" />
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
            Feature this product on the homepage
          </label>
          <div className="sm:col-span-2 flex gap-3">
            <button className="button-primary">Save</button>
            <button type="button" onClick={() => setEditing(null)} className="button-secondary border-charcoal/20 text-charcoal hover:bg-charcoal hover:text-white">Cancel</button>
          </div>
        </form>
      )}

      <div className="table-shell">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left border-b border-charcoal/10 text-charcoal/70">
              <th className="py-2">Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-charcoal/5">
                <td className="py-2">{p.name}</td>
                <td>{p.category_name}</td>
                <td>{formatNPR(p.discount_price || p.price)}</td>
                <td>{p.stock}</td>
                <td className="text-right space-x-3">
                  <button onClick={() => startEdit(p)} className="text-indigo font-medium">Edit</button>
                  {confirmDeleteId === p.id ? (
                    <>
                      <span className="text-xs">Confirm?</span>
                      <button onClick={() => handleDelete(p.id)} className="text-crimson font-medium">Yes</button>
                      <button onClick={() => setConfirmDeleteId(null)}>No</button>
                    </>
                  ) : (
                    <button onClick={() => setConfirmDeleteId(p.id)} className="text-crimson font-medium">Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TextField({ label, ...props }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input {...props} onChange={(e) => props.onChange(e.target.value)} className="field-control" />
    </div>
  );
}
