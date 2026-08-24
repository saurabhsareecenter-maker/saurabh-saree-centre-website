import React, { useState } from 'react';
import { WhatsAppIcon } from './WhatsAppIcon';

export const WhatsAppButton = () => {
  const [isHovered, setIsHovered] = useState(false);
  const whatsappNumber = '919044653880';
  const defaultMessage = encodeURIComponent('Hello Saurabh Saree Center, I am interested in your products. Please share more details.');
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${defaultMessage}`;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      gap: '0.65rem'
    }}>
      {/* Tooltip Badge */}
      <span style={{
        backgroundColor: '#FFFFFF',
        color: '#1C1917',
        fontSize: '0.8rem',
        fontWeight: 600,
        padding: '0.4rem 0.85rem',
        borderRadius: 'var(--radius-full)',
        boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
        border: '1px solid var(--color-border)',
        opacity: isHovered ? 1 : 0,
        transform: isHovered ? 'translateX(0)' : 'translateX(10px)',
        transition: 'opacity 0.3s ease, transform 0.3s ease',
        pointerEvents: 'none',
        whiteSpace: 'nowrap'
      }}>
        Chat with Us
      </span>

      {/* Floating WhatsApp Transparent PNG Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact Saurabh Saree Center on WhatsApp"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          width: '68px',
          height: '68px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), filter 0.3s ease',
          transform: isHovered ? 'scale(1.12)' : 'scale(1)',
          textDecoration: 'none',
          filter: isHovered ? 'drop-shadow(0 8px 18px rgba(37, 211, 102, 0.55))' : 'drop-shadow(0 4px 14px rgba(0,0,0,0.28))'
        }}
      >
        <WhatsAppIcon size="100%" />
      </a>
    </div>
  );
};
