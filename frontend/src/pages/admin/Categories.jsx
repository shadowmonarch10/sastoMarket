import React, { useEffect, useState } from 'react';
import client from '../../api/client';
import Loading from '../../components/Loading';

const EMPTY = { name: '', description: '', image: '' };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  function load() {
    setLoading(true);
    client.get('/categories').then((res) => setCategories(res.data.categories)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  function startEdit(c) {
    setEditing(c.id);
    setForm({ name: c.name, description: c.description, image: c.image });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      if (editing === 'new') await client.post('/categories', form);
      else await client.put(`/categories/${editing}`, form);
      setEditing(null);
      setForm(EMPTY);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await client.delete(`/categories/${id}`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loading />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Categories</h1>
        <button onClick={() => { setEditing('new'); setForm(EMPTY); }} className="rounded-md bg-indigo px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-light">+ Add Category</button>
      </div>

      {error && <p className="text-crimson text-sm mb-4">{error}</p>}

      {editing && (
        <form onSubmit={handleSubmit} className="surface-panel mb-6 space-y-3 p-5">
          <input required placeholder="Category name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field-control" />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="field-control" />
          <input placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="field-control" />
          <div className="flex gap-3">
            <button className="button-primary">Save</button>
            <button type="button" onClick={() => setEditing(null)} className="button-secondary border-charcoal/20 text-charcoal hover:bg-charcoal hover:text-white">Cancel</button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {categories.map((c) => (
          <div key={c.id} className="surface-panel flex items-center justify-between p-4">
            <div>
              <p className="font-medium">{c.name}</p>
              <p className="text-xs text-charcoal/70">{c.product_count} products</p>
            </div>
            <div className="space-x-3">
              <button onClick={() => startEdit(c)} className="text-indigo font-medium text-sm">Edit</button>
              <button onClick={() => handleDelete(c.id)} className="text-crimson font-medium text-sm">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
