import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, ArrowRight } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { CartItem } from './CartItem';
import { formatCurrency } from '../../utils/formatters';

export const CartDrawer = () => {
  const { cart, isCartDrawerOpen, setIsCartDrawerOpen, cartSubtotal, totalCartCount } = useShop();
  const navigate = useNavigate();

  if (!isCartDrawerOpen) return null;

  const handleClose = () => setIsCartDrawerOpen(false);

  return (
    <div className="modal-backdrop" onClick={handleClose} style={{ zIndex: 1150 }}>
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          maxWidth: '420px',
          backgroundColor: '#FFFFFF',
          boxShadow: 'var(--shadow-drawer)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1151,
          animation: 'drawerSlideRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'var(--color-bg-primary)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShoppingBag size={20} style={{ color: 'var(--color-brand-primary)' }} />
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Your Bag ({totalCartCount})
            </h3>
          </div>
          <button 
            onClick={handleClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-main)' }}
          >
            <X size={22} />
          </button>
        </div>

        {/* Cart Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 1.5rem' }}>
          {cart.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {cart.map(item => (
                <CartItem key={item.cartItemId} item={item} />
              ))}
            </div>
          ) : (
            <div style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '2rem 1rem'
            }}>
              <div style={{
                width: '70px',
                height: '70px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-brand-subtle)',
                color: 'var(--color-brand-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem'
              }}>
                <ShoppingBag size={32} />
              </div>
              <h4 className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 600 }}>
                Your wardrobe is waiting.
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
                Explore our handcrafted sarees, kurtis, and designer kurta sets to fill your bag with timeless elegance.
              </p>
              <button 
                onClick={() => {
                  handleClose();
                  navigate('/shop');
                }}
                className="btn btn-primary btn-block"
              >
                START SHOPPING
              </button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {cart.length > 0 && (
          <div style={{
            padding: '1.25rem 1.5rem',
            borderTop: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-bg-primary)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem', fontWeight: 700 }}>
              <span>Subtotal</span>
              <span style={{ color: 'var(--color-brand-primary)' }}>{formatCurrency(cartSubtotal)}</span>
            </div>

            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', margin: 0 }}>
              Taxes and shipping calculated at checkout. Free shipping on orders &gt; ₹999.
            </p>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button 
                onClick={() => {
                  handleClose();
                  navigate('/cart');
                }}
                className="btn btn-secondary"
                style={{ flex: 1, fontSize: '0.8rem' }}
              >
                VIEW CART
              </button>
              <button 
                onClick={() => {
                  handleClose();
                  navigate('/checkout');
                }}
                className="btn btn-primary"
                style={{ flex: 1, fontSize: '0.8rem' }}
              >
                CHECKOUT <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
