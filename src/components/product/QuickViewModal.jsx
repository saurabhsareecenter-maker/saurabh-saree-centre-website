import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, Heart, Check, ArrowRight } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { RatingStars } from '../common/RatingStars';
import { formatCurrency, calcDiscountPercent } from '../../utils/formatters';

export const QuickViewModal = () => {
  const { quickViewProduct, setQuickViewProduct, addToCart, toggleWishlist, isInWishlist } = useShop();

  if (!quickViewProduct) return null;

  const [selectedImage, setSelectedImage] = useState(quickViewProduct.images[0]);
  const [selectedSize, setSelectedSize] = useState(
    quickViewProduct.sizes && quickViewProduct.sizes.length > 0 ? quickViewProduct.sizes[0] : 'Free Size'
  );
  const [quantity, setQuantity] = useState(1);

  const isWishlisted = isInWishlist(quickViewProduct.id);
  const discountPercent = quickViewProduct.discount || calcDiscountPercent(quickViewProduct.price, quickViewProduct.mrp);

  const handleClose = () => setQuickViewProduct(null);

  const handleAddToCart = () => {
    addToCart(quickViewProduct, selectedSize, quickViewProduct.color, quantity);
    handleClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleClose} style={{ zIndex: 1250 }}>
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '850px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          position: 'relative',
          maxHeight: '90vh',
          animation: 'slideUp 0.3s ease'
        }}
      >
        {/* Close Button */}
        <button 
          onClick={handleClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            zIndex: 10,
            background: '#FFFFFF',
            border: '1px solid var(--color-border)',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <X size={18} />
        </button>

        {/* Gallery Column */}
        <div style={{ padding: '1.5rem', backgroundColor: '#FAF8F5', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ width: '100%', height: '380px', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            <img 
              src={selectedImage} 
              alt={quickViewProduct.name} 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          {/* Thumbnails */}
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
            {quickViewProduct.images.map((img, idx) => (
              <img 
                key={idx} 
                src={img} 
                alt="" 
                onClick={() => setSelectedImage(img)}
                style={{
                  width: '60px',
                  height: '75px',
                  objectFit: 'cover',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  border: selectedImage === img ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                  opacity: selectedImage === img ? 1 : 0.7
                }}
              />
            ))}
          </div>
        </div>

        {/* Info Column */}
        <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', overflowY: 'auto' }}>
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-accent-gold)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {quickViewProduct.categoryName} • {quickViewProduct.fabric}
            </span>
            <h2 className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 600, marginTop: '0.25rem' }}>
              {quickViewProduct.name}
            </h2>
            <div style={{ marginTop: '0.5rem' }}>
              <RatingStars rating={quickViewProduct.rating} reviewsCount={quickViewProduct.reviews} />
            </div>
          </div>

          {/* Pricing */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
              {formatCurrency(quickViewProduct.price)}
            </span>
            {quickViewProduct.mrp > quickViewProduct.price && (
              <span style={{ fontSize: '1rem', color: 'var(--color-text-light)', textDecoration: 'line-through' }}>
                {formatCurrency(quickViewProduct.mrp)}
              </span>
            )}
            {discountPercent > 0 && (
              <span className="badge badge-sale">{discountPercent}% OFF</span>
            )}
          </div>

          {/* Short Desc */}
          <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', lineHeight: '1.5' }}>
            {quickViewProduct.shortDescription}
          </p>

          {/* Color Indicator */}
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>
              COLOR: <span style={{ fontWeight: 400, color: 'var(--color-text-muted)' }}>{quickViewProduct.color}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: quickViewProduct.colorHex || '#6B1D2F',
                border: '2px solid #FFFFFF',
                boxShadow: '0 0 0 2px var(--color-brand-primary)'
              }} />
            </div>
          </div>

          {/* Size Selector */}
          {quickViewProduct.sizes && quickViewProduct.sizes.length > 0 && (
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                SELECT SIZE:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {quickViewProduct.sizes.map((sz, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedSize(sz)}
                    style={{
                      padding: '0.5rem 0.85rem',
                      borderRadius: 'var(--radius-sm)',
                      border: selectedSize === sz ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                      backgroundColor: selectedSize === sz ? 'var(--color-brand-subtle)' : '#FFFFFF',
                      color: selectedSize === sz ? 'var(--color-brand-primary)' : 'var(--color-text-main)',
                      fontWeight: selectedSize === sz ? 700 : 500,
                      cursor: 'pointer',
                      fontSize: '0.85rem'
                    }}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selector */}
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>QUANTITY:</div>
            <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
              <button 
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                style={{ padding: '0.4rem 0.8rem', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 700 }}
              >
                -
              </button>
              <span style={{ padding: '0.4rem 1rem', fontSize: '0.9rem', fontWeight: 600 }}>{quantity}</span>
              <button 
                onClick={() => setQuantity(q => q + 1)}
                style={{ padding: '0.4rem 0.8rem', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 700 }}
              >
                +
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button 
              onClick={handleAddToCart}
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              <ShoppingBag size={16} /> ADD TO BAG
            </button>
            <button 
              onClick={() => toggleWishlist(quickViewProduct)}
              className="btn btn-icon"
              style={{ color: isWishlisted ? 'var(--color-brand-primary)' : 'var(--color-text-main)' }}
              title="Add to Wishlist"
            >
              <Heart size={18} fill={isWishlisted ? "var(--color-brand-primary)" : "none"} />
            </button>
          </div>

          <Link 
            to={`/product/${quickViewProduct.slug}`}
            onClick={handleClose}
            style={{
              fontSize: '0.85rem',
              color: 'var(--color-brand-primary)',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              marginTop: '0.5rem'
            }}
          >
            View Complete Specifications & Wash Care <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .modal-backdrop > div {
            grid-template-columns: 1fr !important;
            overflow-y: auto !important;
          }
        }
      `}</style>
    </div>
  );
};
