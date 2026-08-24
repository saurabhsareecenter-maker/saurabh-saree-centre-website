import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { productService } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

export const SearchOverlay = () => {
  const { isSearchOpen, setIsSearchOpen } = useShop();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const trendingSearches = [
    "Kanjivaram Silk Saree",
    "Lucknowi Chikankari Kurti",
    "Velvet Anarkali Set",
    "Banarasi Brocade Dupatta",
    "Indo-Western Dress"
  ];

  const recentSearches = [
    "Floral Printed Chiffon",
    "Organza Saree",
    "Mustard Kurta"
  ];

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const fetchAutocomplete = async () => {
      if (query.trim().length > 1) {
        setIsLoading(true);
        const data = await productService.searchAutocomplete(query);
        setResults(data);
        setIsLoading(false);
      } else {
        setResults([]);
      }
    };

    const timer = setTimeout(fetchAutocomplete, 200);
    return () => clearTimeout(timer);
  }, [query]);

  if (!isSearchOpen) return null;

  const handleSearchSubmit = (searchQuery) => {
    const finalQuery = searchQuery || query;
    if (finalQuery.trim()) {
      setIsSearchOpen(false);
      navigate(`/shop?search=${encodeURIComponent(finalQuery.trim())}`);
    }
  };

  return (
    <div className="modal-backdrop" style={{ zIndex: 1200, alignItems: 'flex-start', paddingTop: '4rem' }}>
      <div 
        style={{
          width: '100%',
          maxWidth: '720px',
          backgroundColor: 'var(--color-bg-primary)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          animation: 'slideUp 0.25s ease'
        }}
      >
        {/* Search Input Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--color-border)',
          backgroundColor: '#FFFFFF'
        }}>
          <Search size={22} style={{ color: 'var(--color-brand-primary)' }} />
          <input 
            ref={inputRef}
            type="text"
            placeholder="Search for Sarees, Kurtis, Anarkali sets, Dupattas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearchSubmit()}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontFamily: 'var(--font-sans)',
              fontSize: '1.1rem',
              color: 'var(--color-text-main)',
              background: 'transparent'
            }}
          />
          {query && (
            <button 
              onClick={() => setQuery('')} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}
            >
              Clear
            </button>
          )}
          <button 
            onClick={() => setIsSearchOpen(false)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-main)', padding: '0.2rem' }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Search Body Content */}
        <div style={{ padding: '1.5rem', maxHeight: '70vh', overflowY: 'auto' }}>
          
          {/* Autocomplete Results */}
          {query.trim().length > 1 ? (
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '1rem', textTransform: 'uppercase' }}>
                {isLoading ? 'Searching...' : `Product Matches (${results.length})`}
              </div>
              {results.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {results.map(product => (
                    <div 
                      key={product.id}
                      onClick={() => {
                        setIsSearchOpen(false);
                        navigate(`/product/${product.slug}`);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid var(--color-border)',
                        cursor: 'pointer',
                        transition: 'border-color 0.2s ease'
                      }}
                    >
                      <img 
                        src={product.images[0]} 
                        alt={product.name} 
                        style={{ width: '50px', height: '65px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                      <div style={{ flex: 1 }}>
                        <h5 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', fontWeight: 600 }}>{product.name}</h5>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{product.categoryName} • {product.fabric}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 700, color: 'var(--color-brand-primary)', fontSize: '0.95rem' }}>{formatCurrency(product.price)}</span>
                        {product.mrp > product.price && (
                          <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-light)', textDecoration: 'line-through' }}>
                            {formatCurrency(product.mrp)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={() => handleSearchSubmit()}
                    className="btn btn-outline-gold btn-block"
                    style={{ marginTop: '0.5rem' }}
                  >
                    View All Results for "{query}" <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--color-text-muted)' }}>
                  No exact product matches found for "{query}". Try checking spellings or browsing categories.
                </div>
              )}
            </div>
          ) : (
            <div>
              {/* Trending Searches */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-brand-primary)', marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                  <TrendingUp size={16} /> Trending Searches
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {trendingSearches.map((term, i) => (
                    <button
                      key={i}
                      onClick={() => handleSearchSubmit(term)}
                      style={{
                        padding: '0.5rem 1rem',
                        borderRadius: 'var(--radius-full)',
                        border: '1px solid var(--color-border)',
                        backgroundColor: '#FFFFFF',
                        fontSize: '0.85rem',
                        color: 'var(--color-text-main)',
                        cursor: 'pointer'
                      }}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Searches */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase' }}>
                  <Clock size={16} /> Recent Searches
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {recentSearches.map((term, i) => (
                    <div 
                      key={i} 
                      onClick={() => handleSearchSubmit(term)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.6rem 0.5rem',
                        fontSize: '0.875rem',
                        color: 'var(--color-text-main)',
                        cursor: 'pointer',
                        borderBottom: '1px dashed var(--color-border)'
                      }}
                    >
                      <span>{term}</span>
                      <ArrowRight size={14} style={{ color: 'var(--color-text-light)' }} />
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
