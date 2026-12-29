import React from 'react';
import { Link } from 'react-router-dom';
import ImageWithFallback from './ImageWithFallback';
import ProductCard from './ProductCard';

export function Hero() {
  return (
    <section className="hero-brick-background text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-7 px-4 py-7 sm:py-8 md:grid-cols-[1.05fr_0.95fr] md:gap-10 md:py-8">
        <div className="max-w-2xl">
          <p className="mb-2 text-base font-semibold text-brass sm:text-lg">Our own marketplace</p>
          <h1 className="mb-4 text-4xl font-bold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-6xl">Useful things for everyday life in Nepal.</h1>
          <p className="mb-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">Headphones, kurtas, kettles and more, delivered to your door.</p>
          <Link to="/products" className="button-cta inline-flex items-center gap-2 rounded-lg px-5 py-3">
            Browse products <span aria-hidden="true">→</span>
          </Link>
        </div>
        <figure className="overflow-hidden rounded-xl border border-charcoal/10 bg-white p-2 shadow-sm">
          <ImageWithFallback src="/images/hero-kathmandu-bazaar.jpg" alt="A street lined with local market shops" className="aspect-[16/7] w-full rounded-lg object-cover object-bottom md:aspect-[2/1]" />
          <figcaption className="px-2 pb-1 pt-3 text-sm text-charcoal/70">A busy shopping lane in Kathmandu.</figcaption>
        </figure>
      </div>
    </section>
  );
}

export function CategoryStrip({ categories }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-5 sm:py-6 md:py-7">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson sm:text-sm">Browse the everyday</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-indigo sm:text-3xl">Shop by category</h2>
        </div>
        <Link to="/categories" className="shrink-0 text-sm font-semibold text-crimson underline decoration-marigold decoration-2 underline-offset-4 hover:text-crimson-dark">All categories</Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-5">
        {categories.map((category) => (
          <Link key={category.id} to={`/products?category=${category.slug}`} className="group overflow-hidden rounded-xl border border-charcoal/10 bg-white transition hover:-translate-y-0.5 hover:border-indigo/30 hover:shadow-md">
            <ImageWithFallback src={category.image} alt={`${category.name} products`} className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
            <span className="flex min-h-12 items-center justify-between gap-2 px-3 py-3 font-display font-semibold text-indigo sm:px-4">
              {category.name}<span aria-hidden="true" className="text-sm text-crimson">→</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ProductRow({ title, eyebrow, products }) {
  if (!products?.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-7 sm:py-8 md:py-10">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-crimson sm:text-sm">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-indigo sm:text-3xl">{title}</h2>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
    </section>
  );
}

export function TrustStrip() {
  return (
    <section className="border-t border-white/10 bg-wood text-white">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-[0.9fr_2.1fr] md:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-marigold sm:text-sm">Shopping, made simple</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">Why shop with us</h2>
        </div>
        <div className="grid gap-4 text-sm text-white/80 sm:grid-cols-3 sm:gap-5">
          <p><strong className="mb-1 block text-white">Prices in NPR</strong>See the price before you add something to your cart.</p>
          <p><strong className="mb-1 block text-white">Two ways to pay</strong>Choose eSewa or Cash on Delivery at checkout.</p>
          <p><strong className="mb-1 block text-white">Real stock levels</strong>See what is in stock before you add it to your cart.</p>
        </div>
      </div>
    </section>
  );
}
