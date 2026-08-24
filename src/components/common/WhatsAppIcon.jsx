import React from 'react';

export const WhatsAppIcon = ({ size = 20, style = {} }) => {
  const pixelSize = typeof size === 'number' ? `${size}px` : size;
  return (
    <img 
      src="/whatsapp-transparent.png" 
      alt="WhatsApp" 
      style={{
        width: pixelSize,
        height: pixelSize,
        objectFit: 'contain',
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        ...style
      }}
    />
  );
};
