import React, { useState, useEffect } from 'react';
import { X, RotateCcw } from 'lucide-react';
import { productService } from '../../services/api';

export const ProductFilters = ({ 
  filters, 
  onFilterChange, 
  onResetFilters,
  isMobileDrawer = false,
  onCloseMobile = null 
}) => {
  
  const [dbCategories, setDbCategories] = useState([]);

  useEffect(() => {
    const fetchCats = async () => {
      const cats = await productService.getCategories();
      if (cats && cats.length > 0) {
        setDbCategories(cats);
      }
    };
    fetchCats();
  }, []);

  const categoryOptions = [
    { label: "All Categories", value: "all" },
    ...dbCategories.map(c => ({ label: c.name, value: c.id || c.slug }))
  ];

  const sizeOptions = ["XS", "S", "M", "L", "XL", "XXL", "Free Size", "Unstitched Blouse"];
  
  const colorOptions = [
    { name: "Maroon & Wine", hex: "#6B1D2F" },
    { name: "Gold & Champagne", hex: "#C5A059" },
    { name: "Pink & Rose", hex: "#E8B4B8" },
    { name: "Black & Midnight", hex: "#111111" },
    { name: "Green & Mint", hex: "#556B2F" },
    { name: "Blue & Teal", hex: "#4169E1" }
  ];

  const fabricOptions = ["Pure Silk", "Chiffon", "Georgette", "Cotton", "Velvet", "Organza", "Cotton Silk"];

  const occasionOptions = [
    { label: "Festive Glam", value: "festive" },
    { label: "Royal Wedding", value: "wedding" },
    { label: "Office Wear", value: "office" },
    { label: "Casual Breeze", value: "casual" },
    { label: "Party Wear", value: "party" }
  ];

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      borderRadius: 'var(--radius-sm)',
      border: isMobileDrawer ? 'none' : '1px solid var(--color-border)',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.75rem'
    }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
        <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Filter Products
        </h4>
        <button 
          onClick={onResetFilters}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--color-brand-primary)',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.25rem'
          }}
        >
          <RotateCcw size={12} /> Reset
        </button>
        {isMobileDrawer && (
          <button onClick={onCloseMobile} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        )}
      </div>

      {/* Categories Dynamic Options */}
      <div>
        <h5 className="filter-title">Category</h5>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {categoryOptions.map(cat => (
            <label key={cat.value} className="filter-checkbox-label">
              <input 
                type="radio" 
                name="category"
                checked={filters.category === cat.value}
                onChange={() => onFilterChange('category', cat.value)}
              />
              <span>{cat.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range Slider */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <h5 className="filter-title">Price Limit</h5>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
            Up to ₹{filters.maxPrice || 15000}
          </span>
        </div>
        <input 
          type="range"
          min="1000"
          max="15000"
          step="500"
          value={filters.maxPrice || 15000}
          onChange={(e) => onFilterChange('maxPrice', Number(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--color-brand-primary)' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-light)', marginTop: '0.25rem' }}>
          <span>₹1,000</span>
          <span>₹15,000+</span>
        </div>
      </div>

      {/* Sizes */}
      <div>
        <h5 className="filter-title">Size</h5>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {sizeOptions.map(sz => (
            <button
              key={sz}
              onClick={() => onFilterChange('size', filters.size === sz ? '' : sz)}
              style={{
                padding: '0.35rem 0.65rem',
                fontSize: '0.75rem',
                borderRadius: 'var(--radius-sm)',
                border: filters.size === sz ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                backgroundColor: filters.size === sz ? 'var(--color-brand-subtle)' : '#FFFFFF',
                color: filters.size === sz ? 'var(--color-brand-primary)' : 'var(--color-text-main)',
                fontWeight: filters.size === sz ? 700 : 500,
                cursor: 'pointer'
              }}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Fabrics */}
      <div>
        <h5 className="filter-title">Fabric & Material</h5>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {fabricOptions.map(fab => (
            <label key={fab} className="filter-checkbox-label">
              <input 
                type="checkbox"
                checked={filters.fabric === fab}
                onChange={() => onFilterChange('fabric', filters.fabric === fab ? '' : fab)}
              />
              <span>{fab}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Occasion */}
      <div>
        <h5 className="filter-title">Occasion</h5>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {occasionOptions.map(occ => (
            <label key={occ.value} className="filter-checkbox-label">
              <input 
                type="checkbox"
                checked={filters.occasion === occ.value}
                onChange={() => onFilterChange('occasion', filters.occasion === occ.value ? '' : occ.value)}
              />
              <span>{occ.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <h5 className="filter-title">Special Tags</h5>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label className="filter-checkbox-label">
            <input 
              type="checkbox"
              checked={filters.onSale || false}
              onChange={(e) => onFilterChange('onSale', e.target.checked)}
            />
            <span>On Sale / Discounted</span>
          </label>
          <label className="filter-checkbox-label">
            <input 
              type="checkbox"
              checked={filters.newArrivals || false}
              onChange={(e) => onFilterChange('newArrivals', e.target.checked)}
            />
            <span>New Arrivals Only</span>
          </label>
        </div>
      </div>

      <style>{`
        .filter-title {
          font-family: var(--font-sans);
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--color-text-main);
          margin-bottom: 0.75rem;
        }
        .filter-checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          color: var(--color-text-muted);
          cursor: pointer;
        }
        .filter-checkbox-label input {
          accent-color: var(--color-brand-primary);
        }
        .filter-checkbox-label:hover {
          color: var(--color-text-main);
        }
      `}</style>
    </div>
  );
};
