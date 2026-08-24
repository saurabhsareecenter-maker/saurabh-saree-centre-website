import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingBag, Layers, Box, ShoppingCart, Users, Ticket, Image, Settings, LogOut, Menu, X, ExternalLink, Search, Bell, MessageSquare
} from 'lucide-react';
import { setPageTitle } from '../../utils/formatters';

export const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [adminUser, setAdminUser] = useState(null);

  useEffect(() => {
    setPageTitle("Admin Management Panel — Saurabh Saree Center");
    const token = localStorage.getItem('vanya_admin_token');
    const userStr = localStorage.getItem('vanya_admin_user');

    if (!token) {
      navigate('/admin/login');
    } else if (userStr) {
      try {
        setAdminUser(JSON.parse(userStr));
      } catch (e) {}
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('vanya_admin_token');
    localStorage.removeItem('vanya_admin_user');
    navigate('/admin/login');
  };

  const isActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { label: 'Products', path: '/admin/products', icon: ShoppingBag },
    { label: 'Inventory', path: '/admin/inventory', icon: Box },
    { label: 'Categories', path: '/admin/categories', icon: Layers },
    { label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
    { label: 'Customers', path: '/admin/customers', icon: Users },
    { label: 'Customer Reviews', path: '/admin/reviews', icon: MessageSquare },
    { label: 'Coupons & Offers', path: '/admin/coupons', icon: Ticket },
    { label: 'Homepage CMS', path: '/admin/homepage', icon: Image },
    { label: 'Store Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#F4EFEA' }}>
      
      {/* Sidebar Navigation */}
      <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`} style={{
        width: '260px',
        backgroundColor: '#1C1917',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        bottom: 0,
        left: 0,
        zIndex: 1000,
        transition: 'transform 0.3s ease',
        boxShadow: '4px 0 16px rgba(0,0,0,0.1)'
      }}>
        {/* Brand Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <img src="/saurabh-saree-logo.png" alt="Logo" style={{ height: '36px', width: 'auto', objectFit: 'contain' }} />
            <div>
              <span className="font-serif" style={{ fontSize: '1.1rem', fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.04em', textTransform: 'uppercase', display: 'block', lineHeight: 1.1 }}>
                SAURABH SAREE CENTER
              </span>
              <span style={{ display: 'block', fontSize: '0.55rem', letterSpacing: '0.15em', color: 'var(--color-accent-gold)', textTransform: 'uppercase', marginTop: '2px' }}>
                ADMIN CONTROL CENTER
              </span>
            </div>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="mobile-close-btn" style={{ display: 'none', background: 'none', border: 'none', color: '#FFF' }}>
            <X size={20} />
          </button>
        </div>

        {/* Nav Links List */}
        <nav style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {navItems.map(item => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link 
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.875rem',
                  fontWeight: active ? 700 : 500,
                  color: active ? '#FFFFFF' : '#A39D97',
                  backgroundColor: active ? 'var(--color-brand-primary)' : 'transparent',
                  textDecoration: 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <Icon size={18} style={{ color: active ? 'var(--color-accent-gold)' : 'inherit' }} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* External Customer Store Link */}
        <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <Link 
            to="/" 
            target="_blank"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.65rem 1rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid rgba(197, 160, 89, 0.4)',
              color: 'var(--color-accent-gold)',
              fontSize: '0.8rem',
              fontWeight: 600,
              textDecoration: 'none'
            }}
          >
            VIEW LIVE STORE <ExternalLink size={14} />
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay Backdrop */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)} 
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 1400
          }} 
        />
      )}

      {/* Main Content Area */}
      <div className="admin-main-wrapper" style={{ flex: 1, marginLeft: '260px', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        
        {/* Top Header Bar */}
        <header className="admin-header-bar" style={{
          height: '65px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1.5rem',
          position: 'sticky',
          top: 0,
          zIndex: 900
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="admin-hamburger-btn"
              style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer' }}
              aria-label="Toggle Admin Navigation"
            >
              <Menu size={22} />
            </button>

            <span className="admin-status-badge" style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.05em', color: '#2E7D32', backgroundColor: 'rgba(76, 175, 80, 0.1)', padding: '0.35rem 0.75rem', borderRadius: 'var(--radius-full)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              ● LIVE STORE DATABASE CONNECTED
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--color-brand-primary)', color: '#FFF', fontWeight: 700, display: 'flex', alignItems: 'center', justify: 'center' }}>
                {adminUser ? adminUser.name.charAt(0) : 'A'}
              </div>
              <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                {adminUser ? adminUser.name : 'Super Admin'}
              </span>
            </div>

            <button 
              onClick={handleLogout}
              style={{ background: 'none', border: 'none', color: 'var(--color-brand-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', fontWeight: 600 }}
              title="Logout"
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </header>

        {/* Page Content Outlet */}
        <main className="admin-main-content" style={{ padding: '2rem', flex: 1 }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 992px) {
          .admin-sidebar {
            transform: translateX(-100%);
          }
          .admin-sidebar.open {
            transform: translateX(0);
          }
          .admin-sidebar + div {
            margin-left: 0 !important;
          }
          .admin-hamburger-btn {
            display: flex !important;
          }
          .mobile-close-btn {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
};
