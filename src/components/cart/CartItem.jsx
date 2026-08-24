import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Heart } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { formatCurrency } from '../../utils/formatters';

export const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart, toggleWishlist, isInWishlist } = useShop();
  const { product, selectedSize, selectedColor, quantity, cartItemId } = item;

  const isWishlisted = isInWishlist(product.id);

  return (
    <div style={{
      display: 'flex',
      gap: '1rem',
      padding: '1rem 0',
      borderBottom: '1px solid var(--color-border)',
      alignItems: 'flex-start'
    }}>
      {/* Thumbnail Image */}
      <Link to={`/product/${product.slug}`} style={{ textDecoration: 'none' }}>
        <img 
          src={product.images[0]} 
          alt={product.name}
          style={{ width: '80px', height: '105px', objectFit: 'cover', borderRadius: '4px' }}
        />
      </Link>

      {/* Item Meta */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Link to={`/product/${product.slug}`} style={{ textDecoration: 'none', color: 'var(--color-text-main)' }}>
            <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', fontWeight: 600 }}>
              {product.name}
            </h4>
          </Link>
          <button
            onClick={() => removeFromCart(cartItemId)}
            style={{ background: 'none', border: 'none', color: 'var(--color-text-light)', cursor: 'pointer', padding: '0.2rem' }}
            title="Remove item"
          >
            <Trash2 size={16} />
          </button>
        </div>

        {/* Variant Info */}
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', display: 'flex', gap: '0.75rem' }}>
          <span>Size: <strong>{selectedSize}</strong></span>
          <span>Color: <strong>{selectedColor}</strong></span>
        </div>

        {/* Price */}
        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-brand-primary)', marginTop: '4px' }}>
          {formatCurrency(product.price * quantity)}
          {quantity > 1 && (
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 400, marginLeft: '0.5rem' }}>
              ({formatCurrency(product.price)} each)
            </span>
          )}
        </div>

        {/* Actions Row: Quantity & Save for later */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
            <button 
              onClick={() => updateQuantity(cartItemId, -1)}
              style={{ padding: '0.2rem 0.6rem', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 700 }}
            >
              -
            </button>
            <span style={{ padding: '0.2rem 0.6rem', fontSize: '0.85rem', fontWeight: 600 }}>{quantity}</span>
            <button 
              onClick={() => updateQuantity(cartItemId, 1)}
              style={{ padding: '0.2rem 0.6rem', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 700 }}
            >
              +
            </button>
          </div>

          <button
            onClick={() => {
              toggleWishlist(product);
              removeFromCart(cartItemId);
            }}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '0.75rem',
              color: 'var(--color-text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem'
            }}
          >
            <Heart size={14} fill={isWishlisted ? "var(--color-brand-primary)" : "none"} /> Save for Later
          </button>
        </div>

      </div>
    </div>
  );
};
