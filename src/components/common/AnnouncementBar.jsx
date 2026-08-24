import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export const AnnouncementBar = () => {
  const [isVisible, setIsVisible] = useState(true);
  const { storeSettings } = useShop();

  if (!isVisible) return null;

  const threshold = storeSettings?.freeShippingThreshold || 999;

  return (
    <div style={{
      backgroundColor: '#6B1D2F',
      color: '#FFFFFF',
      fontSize: '0.75rem',
      fontWeight: '600',
      letterSpacing: '0.08em',
      textTransform: 'uppercase',
      padding: '0.45rem 1rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      zIndex: 101,
      borderBottom: '1px solid rgba(197, 160, 89, 0.3)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textAlign: 'center' }}>
        <Sparkles size={14} style={{ color: '#C5A059' }} />
        <span>FREE EXPRESS SHIPPING ON ORDERS ABOVE ₹{threshold} | USE CODE <strong style={{ color: '#C5A059' }}>WELCOME10</strong> FOR 10% OFF</span>
      </div>
      <button 
        onClick={() => setIsVisible(false)}
        style={{
          position: 'absolute',
          right: '1rem',
          background: 'none',
          border: 'none',
          color: '#FFFFFF',
          cursor: 'pointer',
          opacity: 0.75
        }}
        aria-label="Close Announcement"
      >
        <X size={14} />
      </button>
    </div>
  );
};
