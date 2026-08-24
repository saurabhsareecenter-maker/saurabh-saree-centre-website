import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export const Breadcrumb = ({ items = [] }) => {
  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.4rem',
      fontSize: '0.8rem',
      color: 'var(--color-text-muted)',
      margin: '1.25rem 0'
    }}>
      <Link to="/" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>
        Home
      </Link>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <ChevronRight size={14} style={{ opacity: 0.6 }} />
          {item.link ? (
            <Link to={item.link} style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>
              {item.label}
            </Link>
          ) : (
            <span style={{ color: 'var(--color-brand-primary)', fontWeight: 600 }}>
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};
