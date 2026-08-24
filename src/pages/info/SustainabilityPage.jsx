import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, RefreshCw, ShieldCheck } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { setPageTitle } from '../../utils/formatters';

export const SustainabilityPage = () => {
  useEffect(() => {
    setPageTitle("Sustainable Fashion — Saurabh Saree Center");
  }, []);

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <Breadcrumb items={[{ label: 'SUSTAINABLE FASHION' }]} />

      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        padding: '3.5rem 2.5rem',
        maxWidth: '850px',
        margin: '0 auto'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#2E7D32', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '0.5rem' }}>
          <Leaf size={16} /> ETHICAL & SLOW FASHION
        </div>
        <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 600, color: 'var(--color-brand-primary)', marginBottom: '1.5rem' }}>
          Slow Fashion & Sustainable Craftsmanship
        </h1>

        <div style={{ fontSize: '1rem', color: 'var(--color-text-main)', lineHeight: 1.8, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <p>
            Ethnic sarees and handloom weaves are naturally sustainable. Built to last for generations, handloom sarees are heirloom pieces passed down from mother to daughter.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', margin: '1rem 0' }}>
            <div style={{ padding: '1.25rem', backgroundColor: 'var(--color-bg-primary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
              <h4 style={{ color: 'var(--color-brand-primary)', margin: 0, fontWeight: 700 }}>Natural Fibers</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.5rem', margin: 0 }}>
                We prioritize pure mulmul cottons, natural silks, organzas, and eco-friendly dye processes.
              </p>
            </div>
            <div style={{ padding: '1.25rem', backgroundColor: 'var(--color-bg-primary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
              <h4 style={{ color: 'var(--color-brand-primary)', margin: 0, fontWeight: 700 }}>Zero Waste Craft</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginTop: '0.5rem', margin: 0 }}>
                Unstitched sarees and draped ethnic garments produce zero fabric cutting waste during manufacturing.
              </p>
            </div>
          </div>

          <p>
            By supporting handloom craftsmanship, our customers actively support low-carbon, human-centric art forms that protect India's heritage while caring for our planet.
          </p>
        </div>

        <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
          <Link to="/shop" className="btn btn-primary">
            DISCOVER ETHNIC WEAVES
          </Link>
        </div>
      </div>
    </div>
  );
};
