import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag, Menu } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export const Header = ({ onOpenMobileMenu }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { totalCartCount, wishlist, setIsCartDrawerOpen, setIsSearchOpen, user } = useShop();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const wishlistCount = wishlist.length;

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxSizing: 'border-box',
      minHeight: '76px',
      backgroundColor: isScrolled ? 'rgba(255, 255, 255, 0.95)' : '#FAF8F5',
      backdropFilter: isScrolled ? 'blur(10px)' : 'none',
      borderBottom: '1px solid var(--color-border)',
      boxShadow: isScrolled ? 'var(--shadow-sm)' : 'none',
      transition: 'background-color 0.3s ease, box-shadow 0.3s ease',
      padding: '0.85rem 0',
      display: 'flex',
      alignItems: 'center'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Mobile Left: Menu Hamburger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button 
            className="mobile-menu-btn"
            onClick={onOpenMobileMenu}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-main)',
              display: 'none'
            }}
            aria-label="Open Navigation Menu"
          >
            <Menu size={24} />
          </button>

          {/* Official Brand Logo */}
          <Link to="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
            <img 
              src="/saurabh-saree-logo.png" 
              alt="Saurabh Saree Centre" 
              style={{
                height: isScrolled ? '50px' : '62px',
                maxHeight: '65px',
                width: 'auto',
                objectFit: 'contain',
                transition: 'height 0.3s ease',
                display: 'block'
              }}
            />
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Home</Link>
          <Link to="/shop" className={`nav-link ${isActive('/shop') ? 'active' : ''}`}>Shop All</Link>
          <Link to="/sarees" className={`nav-link ${isActive('/sarees') ? 'active' : ''}`}>Sarees</Link>
          <Link to="/kurtis" className={`nav-link ${isActive('/kurtis') ? 'active' : ''}`}>Kurtis</Link>
          <Link to="/kurta-sets" className={`nav-link ${isActive('/kurta-sets') ? 'active' : ''}`}>Kurta Sets</Link>
          <Link to="/dresses" className={`nav-link ${isActive('/dresses') ? 'active' : ''}`}>Dresses</Link>
          <Link to="/shop?sort=newest" className="nav-link highlight">New Arrivals</Link>
          <Link to="/shop?sale=true" className="nav-link sale">Sale</Link>
        </nav>

        {/* Right Action Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          
          {/* Search Trigger */}
          <button 
            onClick={() => setIsSearchOpen(true)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-text-main)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              padding: '0.4rem'
            }}
            title="Search Products"
            aria-label="Search"
          >
            <Search size={22} />
          </button>

          {/* Account Icon */}
          <Link 
            to={user ? "/account" : "/login"} 
            style={{
              color: 'var(--color-text-main)',
              display: 'flex',
              alignItems: 'center',
              padding: '0.4rem'
            }}
            title={user ? `Account (${user.name})` : "Login / Register"}
          >
            <User size={22} />
          </Link>

          {/* Wishlist Link with Badge */}
          <Link 
            to="/wishlist" 
            style={{
              color: 'var(--color-text-main)',
              display: 'flex',
              alignItems: 'center',
              position: 'relative',
              padding: '0.4rem'
            }}
            title="Wishlist"
          >
            <Heart size={22} />
            {wishlistCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-2px',
                right: '-4px',
                backgroundColor: 'var(--color-brand-primary)',
                color: '#FFFFFF',
                fontSize: '0.65rem',
                fontWeight: 700,
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart Icon with Badge */}
          <button 
            onClick={() => setIsCartDrawerOpen(true)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-brand-primary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              position: 'relative',
              padding: '0.4rem'
            }}
            title="Shopping Bag"
            aria-label="Shopping Bag"
          >
            <ShoppingBag size={23} />
            {totalCartCount > 0 && (
              <span style={{
                position: 'absolute',
                top: '-2px',
                right: '-4px',
                backgroundColor: 'var(--color-accent-gold)',
                color: '#FFFFFF',
                fontSize: '0.65rem',
                fontWeight: 700,
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {totalCartCount}
              </span>
            )}
          </button>

        </div>
      </div>

      <style>{`
        .nav-link {
          text-decoration: none;
          font-size: 0.875rem;
          font-weight: 500;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: var(--color-text-main);
          position: relative;
          padding: 0.25rem 0;
          transition: color var(--transition-fast);
        }
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          width: 0;
          height: 2px;
          background-color: var(--color-brand-primary);
          transition: width var(--transition-normal);
        }
        .nav-link:hover::after, .nav-link.active::after {
          width: 100%;
        }
        .nav-link.highlight {
          color: var(--color-brand-primary);
          font-weight: 600;
        }
        .nav-link.sale {
          color: var(--color-brand-primary);
          font-weight: 700;
        }

        @media (max-width: 992px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-menu-btn {
            display: flex !important;
          }
        }
      `}</style>
    </header>
  );
};
