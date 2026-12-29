import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client';
import Loading from '../components/Loading';
import { CategoryStrip, Hero, ProductRow, TrustStrip } from '../components/HomeSections';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [popular, setPopular] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      client.get('/categories'),
      client.get('/products/featured'),
      client.get('/products/popular'),
      client.get('/products/recommended'),
    ])
      .then(([c, f, p, r]) => {
        setCategories(c.data.categories);
        setFeatured(f.data.products);
        setPopular(p.data.products);
        setRecommended(r.data.products);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading label="Loading SastoMarket…" />;

  return (
    <div>
      <Hero />
      <CategoryStrip categories={categories} />
      <ProductRow eyebrow="For your desk, commute, and kitchen" title="Featured products" products={featured} />
      <ProductRow eyebrow="Popular picks from the catalog" title="Popular products" products={popular} />
      <ProductRow eyebrow="A few more everyday finds" title="You may also like" products={recommended} />
      <TrustStrip />
    </div>
  );
}
