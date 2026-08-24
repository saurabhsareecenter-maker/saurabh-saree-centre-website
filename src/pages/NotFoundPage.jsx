import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { setPageTitle } from '../utils/formatters';

export const NotFoundPage = () => {
  useEffect(() => {
    setPageTitle("404 Page Not Found — VANYA");
  }, []);

  return (
    <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
      <div style={{
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        backgroundColor: 'var(--color-brand-subtle)',
        color: 'var(--color-brand-primary)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '1.5rem'
      }}>
        <Sparkles size={40} />
      </div>

      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-accent-gold)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
        ERROR 404
      </span>
      <h1 className="font-serif" style={{ fontSize: '3rem', fontWeight: 500, marginTop: '0.25rem' }}>
        Page Not Found
      </h1>

      <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem', marginTop: '0.5rem', marginBottom: '2rem', maxWidth: '460px', marginLeft: 'auto', marginRight: 'auto' }}>
        The page you are looking for might have been moved or is temporarily unavailable. Let's return to our fashion collections.
      </p>

      <Link to="/" className="btn btn-primary btn-lg">
        RETURN TO HOMEPAGE <ArrowRight size={18} />
      </Link>
    </div>
  );
};
