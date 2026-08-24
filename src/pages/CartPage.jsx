import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Trash2, ArrowRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { CartItem } from '../components/cart/CartItem';
import { OrderSummary } from '../components/cart/OrderSummary';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { setPageTitle } from '../utils/formatters';

export const CartPage = () => {
  const { cart, totalCartCount, clearCart } = useShop();
  const navigate = useNavigate();

  useEffect(() => {
    setPageTitle("Shopping Bag — VANYA");
  }, []);

  if (cart.length === 0) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-brand-subtle)',
          color: 'var(--color-brand-primary)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1.5rem'
        }}>
          <ShoppingBag size={40} />
        </div>

        <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 500 }}>
          Your wardrobe is waiting.
        </h1>

        <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', marginTop: '0.5rem', marginBottom: '2rem', maxWidth: '460px', marginLeft: 'auto', marginRight: 'auto' }}>
          Explore our handcrafted sarees, designer kurtis, and royal kurta sets to build your dream ethnic collection.
        </p>

        <Link to="/shop" className="btn btn-primary btn-lg">
          START SHOPPING <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      
      <Breadcrumb items={[{ label: 'SHOPPING BAG' }]} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 className="font-serif" style={{ fontSize: '2.25rem', fontWeight: 500 }}>
          Your Shopping Bag ({totalCartCount} items)
        </h1>
        
        <button 
          onClick={clearCart}
          style={{ background: 'none', border: 'none', color: '#D32F2F', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
        >
          <Trash2 size={15} /> Clear Bag
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: '2.5rem',
        alignItems: 'flex-start'
      }}>
        
        {/* Left Cart Items List */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          padding: '1.5rem 2rem'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {cart.map(item => (
              <CartItem key={item.cartItemId} item={item} />
            ))}
          </div>

          <div style={{ paddingTop: '1.5rem', marginTop: '1rem', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between' }}>
            <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-brand-primary)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
              <ArrowLeft size={16} /> Continue Shopping
            </Link>
          </div>
        </div>

        {/* Right Order Summary Column */}
        <div>
          <OrderSummary onProceedCheckout={() => navigate('/checkout')} />
        </div>

      </div>

      <style>{`
        @media (max-width: 992px) {
          .container > div:last-of-type {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
