import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { RatingStars } from '../common/RatingStars';
import { formatCurrency, calcDiscountPercent, resolveImageUrl } from '../../utils/formatters';

export const ProductCard = ({ product }) => {
  const [isHovered, setIsHovered] = useState(false);
  const { toggleWishlist, isInWishlist, addToCart, setQuickViewProduct } = useShop();

  const isWishlisted = isInWishlist(product.id);
  const rawPrimary = (product.images && product.images[0]) ? product.images[0] : '';
  const rawSecondary = (product.images && product.images[1]) ? product.images[1] : rawPrimary;
  const primaryImage = resolveImageUrl(rawPrimary);
  const secondaryImage = resolveImageUrl(rawSecondary);
  const discountPercent = product.discount || calcDiscountPercent(product.price, product.mrp);

  return (
    <div 
      className="product-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--color-border)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease'
      }}
    >
      {/* Image Container with Badges & Wishlist Button */}
      <div style={{
        position: 'relative',
        width: '100%',
        paddingTop: '135%', /* 4:3 high fashion aspect ratio */
        overflow: 'hidden',
        backgroundColor: '#F7F4EF'
      }}>
        <Link to={`/product/${product.slug || product.id}`}>
          <img 
            src={isHovered ? secondaryImage : primaryImage} 
            alt={product.name}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.5s ease, opacity 0.3s ease',
              transform: isHovered ? 'scale(1.05)' : 'scale(1)'
            }}
            loading="lazy"
          />
        </Link>

        {/* Badges Overlay */}
        <div style={{
          position: 'absolute',
          top: '0.75rem',
          left: '0.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.35rem',
          zIndex: 2
        }}>
          {(product.inStock === false || product.in_stock === false) ? (
            <span className="badge" style={{ backgroundColor: '#D32F2F', color: '#FFF' }}>Out of Stock</span>
          ) : (
            <>
              {product.isNew && <span className="badge badge-new">New</span>}
              {product.isBestseller && <span className="badge badge-bestseller">Bestseller</span>}
              {discountPercent > 0 && <span className="badge badge-sale">{discountPercent}% Off</span>}
            </>
          )}
        </div>

        {/* Wishlist Floating Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product);
          }}
          style={{
            position: 'absolute',
            top: '0.75rem',
            right: '0.75rem',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 3,
            color: isWishlisted ? 'var(--color-brand-primary)' : 'var(--color-text-main)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            transition: 'transform 0.2s ease, color 0.2s ease'
          }}
          aria-label="Add to Wishlist"
        >
          <Heart 
            size={18} 
            fill={isWishlisted ? "var(--color-brand-primary)" : "none"} 
            style={{ animation: isWishlisted ? 'pulseHeart 0.3s ease' : 'none' }}
          />
        </button>

        {/* Desktop Quick Actions Overlay */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '0.5rem',
          display: 'flex',
          gap: '0.4rem',
          zIndex: 3,
          boxSizing: 'border-box',
          transform: isHovered ? 'translateY(0)' : 'translateY(100%)',
          opacity: isHovered ? 1 : 0,
          transition: 'all 0.3s ease',
          background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent)'
        }}>
          <button 
            onClick={() => setQuickViewProduct(product)}
            className="btn btn-secondary btn-sm"
            style={{ 
              flex: '1 1 0%',
              minWidth: 0,
              padding: '0.4rem 0.25rem',
              backgroundColor: '#FFFFFF',
              fontSize: '0.7rem',
              whiteSpace: 'nowrap',
              justifyContent: 'center',
              boxSizing: 'border-box'
            }}
          >
            <Eye size={13} style={{ flexShrink: 0 }} /> <span style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>Quick View</span>
          </button>
          <button 
            onClick={() => (product.inStock !== false && product.in_stock !== false) && addToCart(product)}
            disabled={product.inStock === false || product.in_stock === false}
            className="btn btn-primary btn-sm"
            style={{ 
              flex: '1 1 0%',
              minWidth: 0,
              padding: '0.4rem 0.25rem',
              fontSize: '0.7rem',
              whiteSpace: 'nowrap',
              justifyContent: 'center',
              boxSizing: 'border-box',
              opacity: (product.inStock === false || product.in_stock === false) ? 0.6 : 1,
              cursor: (product.inStock === false || product.in_stock === false) ? 'not-allowed' : 'pointer'
            }}
          >
            <ShoppingBag size={13} style={{ flexShrink: 0 }} /> <span style={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>{(product.inStock === false || product.in_stock === false) ? 'Sold Out' : 'Quick Add'}</span>
          </button>
        </div>
      </div>

      {/* Card Info Content */}
      <div style={{
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.4rem',
        flex: 1,
        justifyContent: 'space-between'
      }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {product.categoryName} • {product.fabric}
          </div>
          
          <Link 
            to={`/product/${product.slug}`}
            style={{ textDecoration: 'none', color: 'var(--color-text-main)' }}
          >
            <h3 className="line-clamp-1" style={{
              fontSize: '0.95rem',
              fontWeight: 600,
              fontFamily: 'var(--font-sans)',
              marginTop: '2px',
              transition: 'color 0.2s ease'
            }}>
              {product.name}
            </h3>
          </Link>

          <div style={{ marginTop: '4px' }}>
            <RatingStars rating={product.rating} reviewsCount={product.reviews} size={12} />
          </div>
        </div>

        {/* Price & Mobile Add */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
              {formatCurrency(product.price)}
            </span>
            {product.mrp > product.price && (
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-light)', textDecoration: 'line-through' }}>
                {formatCurrency(product.mrp)}
              </span>
            )}
          </div>

          {/* Mobile Quick Add Button */}
          <button 
            onClick={() => addToCart(product)}
            className="mobile-quick-add-btn"
            style={{
              display: 'none',
              background: 'none',
              border: '1px solid var(--color-brand-primary)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--color-brand-primary)',
              padding: '0.35rem 0.65rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Add +
          </button>
        </div>

      </div>

      <style>{`
        .product-card:hover {
          box-shadow: var(--shadow-md);
          transform: translateY(-3px);
        }
        @media (max-width: 768px) {
          .mobile-quick-add-btn {
            display: inline-flex !important;
          }
        }
      `}</style>
    </div>
  );
};
