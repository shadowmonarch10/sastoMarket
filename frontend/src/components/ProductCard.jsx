import React from 'react';
import { Link } from 'react-router-dom';
import { formatNPR } from './formatPrice';
import StarRating from './StarRating';
import ImageWithFallback from './ImageWithFallback';
import { useWishlist } from '../context/WishlistContext';
import { useUi } from '../context/UiContext';

export default function ProductCard({ product, variant = 'grid' }) {
  const hasDiscount = product.discount_price && product.discount_price < product.price;
  const outOfStock = product.stock <= 0;
  const { toggle, isSaved } = useWishlist();
  const { toast } = useUi();

  return (
    <div
      className={`group product-card relative ${variant === 'list' ? 'flex items-center' : 'flex flex-col'}`}
    >
      <Link to={`/products/${product.slug}`} className={variant === 'list' ? 'h-28 w-28 shrink-0 overflow-hidden bg-cream sm:h-36 sm:w-36' : 'relative mx-auto aspect-square w-full max-w-56 overflow-hidden bg-cream'}>
        <ImageWithFallback
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
      </Link>
      <button type="button" aria-label={isSaved(product.id) ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} onClick={() => { toggle(product); toast(isSaved(product.id) ? 'Removed from wishlist' : 'Saved to wishlist'); }} className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-lg leading-none text-crimson shadow-sm transition hover:scale-110">
        {isSaved(product.id) ? '♥' : '♡'}
      </button>
      <Link to={`/products/${product.slug}`} className={variant === 'list' ? 'flex flex-1 flex-col gap-1 p-3 sm:p-4' : 'flex flex-1 flex-col gap-1 p-4'}>
        <p className="text-xs uppercase tracking-wide text-charcoal/70">{product.category_name}</p>
        <h3 className="line-clamp-2 font-display text-sm font-medium leading-snug transition group-hover:text-crimson">{product.name}</h3>
        <StarRating rating={product.rating} count={product.rating_count} />
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-2">
          <span className="font-semibold text-indigo">{formatNPR(hasDiscount ? product.discount_price : product.price)}</span>
          {hasDiscount && <span className="text-xs font-medium text-charcoal/70 line-through">{formatNPR(product.price)}</span>}
        </div>
        {outOfStock ? (
          <span className="status-badge status-badge-danger">Out of stock</span>
        ) : (
          <span className="status-badge status-badge-success">In stock</span>
        )}
      </Link>
    </div>
  );
}
