import React from 'react';
import { Star } from 'lucide-react';

export const RatingStars = ({ rating = 5, reviewsCount, size = 14 }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#D4AF37' }}>
        {[...Array(5)].map((_, i) => (
          <Star 
            key={i} 
            size={size} 
            fill={i < fullStars ? "#D4AF37" : (i === fullStars && hasHalfStar ? "#D4AF37" : "none")} 
            stroke="#D4AF37"
            strokeWidth={1.5}
          />
        ))}
      </div>
      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-main)' }}>
        {rating.toFixed(1)}
      </span>
      {reviewsCount !== undefined && (
        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
          ({reviewsCount})
        </span>
      )}
    </div>
  );
};
