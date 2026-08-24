import React from 'react';
import { Link } from 'react-router-dom';
import { X, ChevronRight, Heart, User, ShoppingBag, Search } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export const MobileNavDrawer = ({ isOpen, onClose }) => {
  const { wishlist, totalCartCount, setIsSearchOpen, user } = useShop();

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 1100 }}>
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: '85%',
          maxWidth: '340px',
          backgroundColor: 'var(--color-bg-primary)',
          boxShadow: 'var(--shadow-drawer)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1101,
          animation: 'drawerSlideRight 0.3s ease'
        }}
      >
        {/* Header */}
        <div style={{
          padding: '1.25rem',
          backgroundColor: 'var(--color-brand-primary)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div>
            <span className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 600, letterSpacing: '0.1em' }}>
              VANYA
            </span>
            <span style={{ display: 'block', fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--color-accent-gold)' }}>
              FINE INDIAN ETHNIC WEAR
            </span>
          </div>
          <button 
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Quick Search */}
        <div style={{ padding: '1rem' }}>
          <button
            onClick={() => { onClose(); setIsSearchOpen(true); }}
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--color-text-muted)',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            <Search size={16} />
            <span>Search Sarees, Kurtis, Sets...</span>
          </button>
        </div>

        {/* Nav Links */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 1rem' }}>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <li>
              <Link to="/" onClick={onClose} className="drawer-link">
                Home <ChevronRight size={16} />
              </Link>
            </li>
            <li>
              <Link to="/shop" onClick={onClose} className="drawer-link">
                Shop All <ChevronRight size={16} />
              </Link>
            </li>
            <li>
              <Link to="/sarees" onClick={onClose} className="drawer-link">
                Sarees Collection <ChevronRight size={16} />
              </Link>
            </li>
            <li>
              <Link to="/kurtis" onClick={onClose} className="drawer-link">
                Kurtis & Tunics <ChevronRight size={16} />
              </Link>
            </li>
            <li>
              <Link to="/kurta-sets" onClick={onClose} className="drawer-link">
                Kurta & Sharara Sets <ChevronRight size={16} />
              </Link>
            </li>
            <li>
              <Link to="/dresses" onClick={onClose} className="drawer-link">
                Indo-Western Dresses <ChevronRight size={16} />
              </Link>
            </li>
            <li>
              <Link to="/dupattas" onClick={onClose} className="drawer-link">
                Statement Dupattas <ChevronRight size={16} />
              </Link>
            </li>
            <li>
              <Link to="/shop?sort=newest" onClick={onClose} className="drawer-link highlight">
                New Arrivals ✨ <ChevronRight size={16} />
              </Link>
            </li>
            <li>
              <Link to="/shop?sale=true" onClick={onClose} className="drawer-link sale">
                Festive Discount Sale 🏷️ <ChevronRight size={16} />
              </Link>
            </li>
          </ul>

          <div style={{ margin: '1.5rem 0', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
            <Link to="/wishlist" onClick={onClose} className="drawer-link">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Heart size={18} /> My Wishlist ({wishlist.length})
              </div>
              <ChevronRight size={16} />
            </Link>
            <Link to={user ? "/account" : "/login"} onClick={onClose} className="drawer-link">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <User size={18} /> {user ? `My Profile (${user.name})` : 'Login / Register'}
              </div>
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>

        {/* Footer info */}
        <div style={{ padding: '1rem', borderTop: '1px solid var(--color-border)', fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
          Free Shipping on orders above ₹999
        </div>
      </div>

      <style>{`
        .drawer-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.85rem 0.5rem;
          font-size: 0.95rem;
          font-weight: 500;
          color: var(--color-text-main);
          text-decoration: none;
          border-bottom: 1px solid rgba(0,0,0,0.04);
        }
        .drawer-link.highlight {
          color: var(--color-brand-primary);
          font-weight: 600;
        }
        .drawer-link.sale {
          color: var(--color-brand-primary);
          font-weight: 700;
        }
      `}</style>
    </div>
  );
};
