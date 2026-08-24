import React from 'react';
import { Link } from 'react-router-dom';
import { Youtube, Facebook, Compass, ShieldCheck, RefreshCw, Truck, CreditCard } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { WhatsAppIcon } from './WhatsAppIcon';

export const Footer = () => {
  const { storeSettings } = useShop();

  const storeName = storeSettings?.storeName || 'Saurabh Saree Center';
  const email = storeSettings?.contactEmail || 'saurabhsareecenter@gmail.com';
  const phone = storeSettings?.contactPhone || '+91 9044653880';
  const cleanPhone = phone.replace(/\D/g, '');
  const threshold = storeSettings?.freeShippingThreshold || 999;

  return (
    <footer style={{
      backgroundColor: 'var(--color-bg-dark)',
      color: 'var(--color-text-on-dark)',
      paddingTop: '4rem',
      paddingBottom: '2rem',
      marginTop: 'auto',
      borderTop: '3px solid var(--color-accent-gold)'
    }}>
      <div className="container">
        
        {/* Brand Value Pillars */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '2rem',
          paddingBottom: '3.5rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(197, 160, 89, 0.15)', color: 'var(--color-accent-gold)' }}>
              <ShieldCheck size={28} />
            </div>
            <div>
              <h5 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', fontWeight: '600', color: '#FFFFFF' }}>100% Authentic Handloom</h5>
              <p style={{ fontSize: '0.8rem', color: '#A39D97', marginTop: '2px' }}>Direct from Indian master weavers</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(197, 160, 89, 0.15)', color: 'var(--color-accent-gold)' }}>
              <RefreshCw size={28} />
            </div>
            <div>
              <h5 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', fontWeight: '600', color: '#FFFFFF' }}>7 Days Hassle-Free Returns</h5>
              <p style={{ fontSize: '0.8rem', color: '#A39D97', marginTop: '2px' }}>Doorstep pickup across India</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(197, 160, 89, 0.15)', color: 'var(--color-accent-gold)' }}>
              <Truck size={28} />
            </div>
            <div>
              <h5 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', fontWeight: '600', color: '#FFFFFF' }}>Express Delivery</h5>
              <p style={{ fontSize: '0.8rem', color: '#A39D97', marginTop: '2px' }}>Free shipping on orders &gt; ₹{threshold}</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(197, 160, 89, 0.15)', color: 'var(--color-accent-gold)' }}>
              <CreditCard size={28} />
            </div>
            <div>
              <h5 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', fontWeight: '600', color: '#FFFFFF' }}>Secure Payments</h5>
              <p style={{ fontSize: '0.8rem', color: '#A39D97', marginTop: '2px' }}>UPI, Cards, NetBanking & COD</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '2.5rem',
          paddingTop: '3.5rem',
          paddingBottom: '3.5rem'
        }}>
          {/* Brand Info */}
          <div style={{ gridColumn: 'span 1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <img src="/saurabh-saree-logo.png" alt="Saurabh Saree Center" style={{ height: '48px', width: 'auto', objectFit: 'contain' }} />
              <span className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '0.04em', color: '#FFFFFF', textTransform: 'uppercase' }}>
                {storeName}
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#A39D97', lineHeight: '1.6', marginTop: '1rem' }}>
              Celebrating timeless Indian craftsmanship through bespoke sarees, royal kurta sets, hand-embroidered kurtis and fine dupattas. Designed for every celebration.
            </p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <a href="https://www.youtube.com/@saurabhsareecenter-11" target="_blank" rel="noreferrer" className="footer-social-icon" aria-label="YouTube Channel"><Youtube size={20} /></a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="footer-heading">Shop Collections</h4>
            <ul className="footer-list">
              <li><Link to="/sarees">Silk & Organza Sarees</Link></li>
              <li><Link to="/kurtis">Lucknowi Kurtis</Link></li>
              <li><Link to="/kurta-sets">Royal Kurta Sets</Link></li>
              <li><Link to="/dresses">Indo-Western Dresses</Link></li>
              <li><Link to="/dupattas">Handwoven Dupattas</Link></li>
              <li><Link to="/shop?sort=newest">New Arrivals</Link></li>
              <li><Link to="/shop?sale=true">Festive Sale</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="footer-heading">Customer Care</h4>
            <ul className="footer-list">
              <li><Link to="/account">Track Your Order</Link></li>
              <li><Link to="/shipping-policy">Shipping Policy</Link></li>
              <li><Link to="/returns-policy">Returns & Refunds</Link></li>
              <li><Link to="/size-guide">Size Guide</Link></li>
              <li><Link to="/reviews">Customer Reviews</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><a href={`tel:${phone}`}>Helpline: {phone}</a></li>
              <li><a href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hello ${storeName}, I am interested in your products. Please share more details.`)}`} target="_blank" rel="noreferrer" style={{ color: '#25D366', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}><WhatsAppIcon size={16} /> WhatsApp: {phone}</a></li>
            </ul>
          </div>

          {/* Company / Our Heritage */}
          <div>
            <h4 className="footer-heading">Our Heritage</h4>
            <ul className="footer-list">
              <li><Link to="/heritage">Our Heritage</Link></li>
              <li><Link to="/artisan-story">Our Artisan Story</Link></li>
              <li><Link to="/sustainability">Sustainable Fashion</Link></li>
              <li><Link to="/store-locator">Store Locator</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
            </ul>
          </div>

        </div>

        {/* Footer Bottom */}
        <div style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          paddingTop: '2rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          fontSize: '0.8rem',
          color: '#A39D97'
        }}>
          <div>
            © 2026 {storeName}. All Rights Reserved. Crafted with care for fine fashion.
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-accent-gold)' }}>
              <span>SECURE PAYMENT METHODS:</span>
              <span style={{ padding: '0.2rem 0.5rem', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '4px', color: '#FFF' }}>UPI</span>
              <span style={{ padding: '0.2rem 0.5rem', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '4px', color: '#FFF' }}>VISA</span>
              <span style={{ padding: '0.2rem 0.5rem', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '4px', color: '#FFF' }}>MASTERCARD</span>
              <span style={{ padding: '0.2rem 0.5rem', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '4px', color: '#FFF' }}>RUPAY</span>
            </div>
          </div>
        </div>

      </div>

      <style>{`
        .footer-heading {
          font-family: var(--font-sans);
          font-size: 0.85rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--color-accent-gold);
          margin-bottom: 1.25rem;
        }
        .footer-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }
        .footer-list a {
          color: #A39D97;
          text-decoration: none;
          font-size: 0.85rem;
          transition: color 0.2s ease;
        }
        .footer-list a:hover {
          color: #FFFFFF;
        }
        .footer-social-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #FFFFFF;
          transition: all 0.2s ease;
        }
        .footer-social-icon:hover {
          border-color: var(--color-accent-gold);
          color: var(--color-accent-gold);
          transform: translateY(-2px);
        }
      `}</style>
    </footer>
  );
};
