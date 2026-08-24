import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Heart, Award, ArrowRight } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { setPageTitle } from '../../utils/formatters';

export const AboutHeritagePage = () => {
  useEffect(() => {
    setPageTitle("Our Heritage & Legacy — Saurabh Saree Center");
  }, []);

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <Breadcrumb items={[{ label: 'OUR HERITAGE' }]} />

      {/* Hero Banner */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        padding: '3.5rem 2.5rem',
        textAlign: 'center',
        marginBottom: '3rem',
        backgroundImage: 'linear-gradient(to right, rgba(107, 29, 47, 0.03), rgba(197, 160, 89, 0.05))'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.35rem 0.85rem',
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'rgba(197, 160, 89, 0.15)',
          color: 'var(--color-brand-primary)',
          fontSize: '0.75rem',
          fontWeight: 700,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          marginBottom: '1rem'
        }}>
          <Sparkles size={14} style={{ color: 'var(--color-accent-gold)' }} /> Indian Weaving Traditions
        </div>

        <h1 className="font-serif" style={{ fontSize: 'clamp(2.25rem, 5vw, 3.25rem)', fontWeight: 600, color: 'var(--color-brand-primary)' }}>
          Saurabh Saree Center
        </h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', maxWidth: '720px', margin: '1rem auto 0', lineHeight: 1.6 }}>
          Celebrating timeless Indian handlooms, pure silk weaves, and hand-crafted ethnic elegance designed for modern women across India.
        </p>
      </div>

      {/* Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>
        <div style={{ backgroundColor: '#FFFFFF', padding: '2rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
          <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(107, 29, 47, 0.08)', color: 'var(--color-brand-primary)', display: 'inline-block', marginBottom: '1rem' }}>
            <Award size={28} />
          </div>
          <h3 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '0.75rem' }}>Authentic Craftsmanship</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
            Every Kanjivaram silk saree, Lucknowi Chikankari kurti, and handcrafted dupatta in our collection is created by master weavers using traditional weaving techniques passed down through generations.
          </p>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', padding: '2rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
          <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(107, 29, 47, 0.08)', color: 'var(--color-brand-primary)', display: 'inline-block', marginBottom: '1rem' }}>
            <ShieldCheck size={28} />
          </div>
          <h3 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '0.75rem' }}>Purity & Quality Assurance</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
            We source pure silks, zaris, fine organzas, and natural cottons directly from artisan clusters to ensure every garment meets strict standards of quality, comfort, and durability.
          </p>
        </div>

        <div style={{ backgroundColor: '#FFFFFF', padding: '2rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
          <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(107, 29, 47, 0.08)', color: 'var(--color-brand-primary)', display: 'inline-block', marginBottom: '1rem' }}>
            <Heart size={28} />
          </div>
          <h3 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '0.75rem' }}>Designed for Every Celebration</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
            From grand bridal weddings to intimate festive pujas and daily elegance, our curation caters to diverse ethnic fashion needs with contemporary elegance.
          </p>
        </div>
      </div>

      {/* CTA Box */}
      <div style={{ textAlign: 'center', backgroundColor: '#FFFFFF', padding: '3rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
        <h2 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600, marginBottom: '1rem' }}>Explore Our Royal Collections</h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', maxWidth: '550px', margin: '0 auto 2rem' }}>
          Discover handcrafted sarees, lehengas, kurtis, and festive sets delivered straight to your doorstep across India.
        </p>
        <Link to="/shop" className="btn btn-primary btn-lg">
          EXPLORE CATALOG <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
};
