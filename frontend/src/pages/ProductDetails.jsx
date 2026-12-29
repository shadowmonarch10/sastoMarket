import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import client from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatNPR } from '../components/formatPrice';
import StarRating from '../components/StarRating';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import ImageWithFallback from '../components/ImageWithFallback';
import { useWishlist } from '../context/WishlistContext';
import { useUi } from '../context/UiContext';

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user } = useAuth();
  const { toggle, isSaved } = useWishlist();
  const { toast } = useUi();

  const [data, setData] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewMsg, setReviewMsg] = useState('');
  const [recentProducts, setRecentProducts] = useState([]);

  useEffect(() => {
    setLoading(true);
    client.get(`/products/${slug}`).then((res) => {
      setData(res.data);
      setQty(1);
      document.title = `${res.data.product.name} — SastoMarket`;
      let description = document.querySelector('meta[name="description"]');
      if (!description) {
        description = document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'description' }));
      }
      description.content = res.data.product.description;
      let schema = document.querySelector('script[data-product-schema]');
      if (!schema) {
        schema = document.createElement('script');
        schema.type = 'application/ld+json';
        schema.setAttribute('data-product-schema', 'true');
        document.head.appendChild(schema);
      }
      schema.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: res.data.product.name, description: res.data.product.description, image: res.data.product.image, offers: { '@type': 'Offer', priceCurrency: 'NPR', price: res.data.product.discount_price || res.data.product.price, availability: res.data.product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' } });
      const recent = JSON.parse(localStorage.getItem('sasto_recently_viewed') || '[]').filter((item) => item.slug !== slug);
      localStorage.setItem('sasto_recently_viewed', JSON.stringify([{ ...res.data.product }, ...recent].slice(0, 6)));
      setRecentProducts(recent.slice(0, 4));
    }).catch(() => setError('Product not found.')).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loading />;
  if (error || !data) return <div className="max-w-3xl mx-auto px-4 py-16 text-center">{error}</div>;

  const { product, related, reviews } = data;
  const hasDiscount = product.discount_price && product.discount_price < product.price;
  const price = hasDiscount ? product.discount_price : product.price;
  const outOfStock = product.stock <= 0;

  async function handleAddToCart() {
    if (!user) return navigate('/login');
    try {
      await addItem(product.id, qty);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleBuyNow() {
    await handleAddToCart();
    navigate('/cart');
  }

  async function submitReview(e) {
    e.preventDefault();
    if (!user) return navigate('/login');
    try {
      await client.post('/reviews', { productId: product.id, ...reviewForm });
      setReviewMsg('Thanks for your review!');
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      setReviewMsg(err.message);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <nav className="text-xs text-charcoal/70 mb-6">
        <Link to="/">Home</Link> / <Link to={`/products?category=${product.category_slug}`}>{product.category_name}</Link> / {product.name}
      </nav>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="surface-panel flex aspect-square items-center justify-center overflow-hidden bg-white p-5 sm:p-10">
          <ImageWithFallback src={product.image} alt={product.name} className="h-full w-full object-contain" />
        </div>

        <div>
          <p className="text-xs uppercase tracking-wide text-charcoal/70 mb-2">{product.category_name}</p>
          <h1 className="text-2xl font-display font-semibold mb-2">{product.name}</h1>
          <StarRating rating={product.rating} count={product.rating_count} />

          <div className="flex items-baseline gap-3 my-4">
            <span className="text-3xl font-semibold text-indigo">{formatNPR(price)}</span>
            {hasDiscount && <span className="text-sm font-medium text-charcoal/70 line-through">{formatNPR(product.price)}</span>}
          </div>
          {hasDiscount && <span className="status-badge status-badge-danger mb-4">Save {Math.round((1 - product.discount_price / product.price) * 100)}%</span>}

          <p className="text-charcoal/70 mb-6">{product.description}</p>

          <p className="text-sm mb-4">
            {outOfStock ? <span className="status-badge status-badge-danger">Out of stock</span> : <span className="status-badge status-badge-success">{product.stock} unit(s) in stock</span>}
          </p>

          {error && <p className="text-crimson text-sm mb-3">{error}</p>}

          {!outOfStock && (
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center border border-charcoal/20 rounded-md">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2">−</button>
                <span className="px-4">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="px-3 py-2">+</button>
              </div>
            </div>
          )}

          <div className="mb-3 flex items-center gap-3 text-sm text-charcoal/70"><span>🚚 Delivery in 2–5 business days</span><span>•</span><span>Cash on delivery available</span></div>
          <div className="flex gap-3">
            <button
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="button-secondary flex-1 py-3 disabled:opacity-40"
            >
              Add to Cart
            </button>
            <button
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="button-cta flex-1 py-3 disabled:opacity-40"
            >
              Buy Now
            </button>
            <button type="button" aria-label="Toggle wishlist" onClick={() => { toggle(product); toast(isSaved(product.id) ? 'Removed from wishlist' : 'Saved to wishlist'); }} className="button-secondary px-4 text-xl">{isSaved(product.id) ? '♥' : '♡'}</button>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 grid md:grid-cols-2 gap-10">
        <div className="surface-panel p-5">
          <h2 className="text-xl font-semibold mb-4">Customer Reviews</h2>
          {reviews.length === 0 ? (
            <p className="text-charcoal/70 text-sm">No reviews yet. Be the first to review this product.</p>
          ) : (
            <ul className="space-y-4">
              {reviews.map((r) => (
                <li key={r.id} className="border-b border-charcoal/10 pb-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{r.user_name}</span>
                    <StarRating rating={r.rating} />
                  </div>
                  {r.comment && <p className="text-sm text-charcoal/70 mt-1">{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="surface-panel p-5">
          <h2 className="text-xl font-semibold mb-4">Write a Review</h2>
          <form onSubmit={submitReview} className="space-y-3">
            <select value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })} className="field-control">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n !== 1 ? 's' : ''}</option>)}
            </select>
            <textarea
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="Share your experience with this product…"
              className="field-control h-24"
            />
            <button type="submit" className="rounded-md bg-indigo px-5 py-2 font-medium text-white transition hover:bg-indigo-light">Submit Review</button>
            {reviewMsg && <p className="text-sm text-teal">{reviewMsg}</p>}
          </form>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-semibold mb-6">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
      {recentProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-semibold">Recently viewed</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{recentProducts.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
}
