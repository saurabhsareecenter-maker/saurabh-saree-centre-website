import React, { useEffect } from 'react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { setPageTitle } from '../../utils/formatters';

export const TermsPage = () => {
  useEffect(() => {
    setPageTitle("Terms of Service — Saurabh Saree Center");
  }, []);

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <Breadcrumb items={[{ label: 'TERMS OF SERVICE' }]} />

      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        padding: '3.5rem 2.5rem',
        maxWidth: '850px',
        margin: '0 auto'
      }}>
        <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 600, color: 'var(--color-brand-primary)', marginBottom: '1.5rem' }}>
          Terms of Service
        </h1>

        <div style={{ fontSize: '0.95rem', color: 'var(--color-text-main)', lineHeight: 1.8, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              1. General Overview
            </h3>
            <p>
              Welcome to <strong>Saurabh Saree Center</strong>. By accessing our website, browsing our catalog, or purchasing products, you agree to comply with our Terms of Service.
            </p>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              2. Product & Color Authenticity
            </h3>
            <p>
              Handloom sarees and handcrafted ethnic apparel feature hand-dyed yarns and manual embroidery. Slight variations in color shade or thread weave are characteristic of authentic handloom art and enhance the uniqueness of every piece.
            </p>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              3. Pricing & Order Acceptance
            </h3>
            <p>
              All prices listed are in Indian Rupees (INR) inclusive of applicable taxes. Saurabh Saree Center reserves the right to cancel orders in case of pricing errors or inventory unavailability, with full refund issued immediately.
            </p>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              4. Governing Law
            </h3>
            <p>
              These terms are governed by the laws of India. For questions regarding our terms, reach out at <strong>saurabhsareecenter@gmail.com</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
