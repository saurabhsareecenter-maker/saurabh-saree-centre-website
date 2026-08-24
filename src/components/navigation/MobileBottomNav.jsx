import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid, Heart, User, ShoppingBag } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export const MobileBottomNav = () => {
  const location = useLocation();
  const { wishlist, totalCartCount, setIsCartDrawerOpen, user } = useShop();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="mobile-bottom-nav">
      <Link to="/" className={`bottom-nav-item ${isActive('/') ? 'active' : ''}`}>
        <Home size={20} />
        <span>Home</span>
      </Link>

      <Link to="/shop" className={`bottom-nav-item ${isActive('/shop') ? 'active' : ''}`}>
        <Grid size={20} />
        <span>Shop</span>
      </Link>

      <Link to="/wishlist" className={`bottom-nav-item ${isActive('/wishlist') ? 'active' : ''}`}>
        <div style={{ position: 'relative' }}>
          <Heart size={20} />
          {wishlist.length > 0 && (
            <span className="bottom-badge">{wishlist.length}</span>
          )}
        </div>
        <span>Wishlist</span>
      </Link>

      <Link to={user ? "/account" : "/login"} className={`bottom-nav-item ${isActive('/account') || isActive('/login') ? 'active' : ''}`}>
        <User size={20} />
        <span>Account</span>
      </Link>

      <button 
        onClick={() => setIsCartDrawerOpen(true)}
        className="bottom-nav-item"
        aria-label="Shopping Cart"
      >
        <div style={{ position: 'relative' }}>
          <ShoppingBag size={20} />
          {totalCartCount > 0 && (
            <span className="bottom-badge gold">{totalCartCount}</span>
          )}
        </div>
        <span>Bag</span>
      </button>

      <style>{`
        .mobile-bottom-nav {
          display: none;
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: 60px;
          background-color: #FFFFFF;
          border-top: 1px solid var(--color-border);
          box-shadow: 0 -4px 12px rgba(0,0,0,0.06);
          z-index: 990;
          align-items: center;
          justify-content: space-around;
          padding: 0 0.5rem;
        }

        .bottom-nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          flex: 1;
          height: 100%;
          color: var(--color-text-muted);
          text-decoration: none;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 0.7rem;
          font-weight: 500;
        }

        .bottom-nav-item.active {
          color: var(--color-brand-primary);
          font-weight: 700;
        }

        .bottom-badge {
          position: absolute;
          top: -4px;
          right: -8px;
          background-color: var(--color-brand-primary);
          color: #FFF;
          font-size: 0.6rem;
          font-weight: 700;
          width: 15px;
          height: 15px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .bottom-badge.gold {
          background-color: var(--color-accent-gold);
        }

        @media (max-width: 768px) {
          .mobile-bottom-nav {
            display: flex;
          }
          body {
            padding-bottom: 60px;
          }
        }
      `}</style>
    </nav>
  );
};
