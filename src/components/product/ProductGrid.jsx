import React from 'react';
import { ProductCard } from './ProductCard';
import { Sparkles } from 'lucide-react';

export const ProductGrid = ({ products = [], isLoading = false, columns = 4 }) => {
  if (isLoading) {
    return (
      <div className="product-grid">
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{ borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            <div className="skeleton" style={{ width: '100%', paddingTop: '135%' }} />
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div className="skeleton" style={{ height: '12px', width: '40%' }} />
              <div className="skeleton" style={{ height: '16px', width: '90%' }} />
              <div className="skeleton" style={{ height: '14px', width: '50%' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '5rem 2rem',
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        margin: '2rem 0'
      }}>
        <div style={{
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-brand-subtle)',
          color: 'var(--color-brand-primary)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1rem'
        }}>
          <Sparkles size={28} />
        </div>
        <h3 className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 600 }}>No Products Match Your Criteria</h3>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '0.5rem', maxWidth: '420px', marginLeft: 'auto', marginRight: 'auto' }}>
          Try clearing your selected price limits or filters to view our full collection of sarees, kurtis, and royal sets.
        </p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};
