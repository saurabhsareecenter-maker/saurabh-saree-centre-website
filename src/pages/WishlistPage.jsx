import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { ProductGrid } from '../components/product/ProductGrid';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { setPageTitle } from '../utils/formatters';

export const WishlistPage = () => {
  const { wishlist } = useShop();

  useEffect(() => {
    setPageTitle("My Wishlist — VANYA");
  }, []);

  if (wishlist.length === 0) {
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
          <Heart size={40} />
        </div>

        <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 500 }}>
          Your wishlist is waiting for something beautiful.
        </h1>

        <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', marginTop: '0.5rem', marginBottom: '2rem', maxWidth: '460px', marginLeft: 'auto', marginRight: 'auto' }}>
          Save your favorite sarees, kurtis, and designer sets here to keep track of them for upcoming functions.
        </p>

        <Link to="/shop" className="btn btn-primary btn-lg">
          DISCOVER COLLECTIONS <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      
      <Breadcrumb items={[{ label: 'MY WISHLIST' }]} />

      <div style={{ marginBottom: '2.5rem' }}>
        <h1 className="font-serif" style={{ fontSize: '2.25rem', fontWeight: 500 }}>
          My Saved Wishlist ({wishlist.length} items)
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          Items saved in your wishlist will remain here until you move them to your bag.
        </p>
      </div>

      <ProductGrid products={wishlist} />
    </div>
  );
};
