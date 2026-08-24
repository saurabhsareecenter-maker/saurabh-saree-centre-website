import React, { useEffect } from 'react';
import { RefreshCw, CheckCircle2 } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { setPageTitle } from '../../utils/formatters';

export const ReturnsPolicyPage = () => {
  useEffect(() => {
    setPageTitle("Returns & Refund Policy — Saurabh Saree Center");
  }, []);

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <Breadcrumb items={[{ label: 'RETURNS & REFUNDS' }]} />

      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        padding: '3.5rem 2.5rem',
        maxWidth: '850px',
        margin: '0 auto'
      }}>
        <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(107, 29, 47, 0.08)', color: 'var(--color-brand-primary)', display: 'inline-block', marginBottom: '1rem' }}>
          <RefreshCw size={32} />
        </div>
        <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 600, color: 'var(--color-brand-primary)', marginBottom: '1.5rem' }}>
          7 Days Hassle-Free Returns & Exchange
        </h1>

        <div style={{ fontSize: '0.95rem', color: 'var(--color-text-main)', lineHeight: 1.8, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              1. 7 Days Return Window
            </h3>
            <p>
              We want you to love your purchase! If you are not completely satisfied with your item size or fit, you can request a return or exchange within <strong>7 days</strong> of delivery.
            </p>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              2. Return Conditions
            </h3>
            <ul style={{ paddingLeft: '1.5rem' }}>
              <li>Item must be unused, unwashed, and undamaged.</li>
              <li>Original tags and brand packaging must be intact.</li>
              <li>Sarees must remain un-stitched / with blouse fabric attached.</li>
            </ul>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              3. Doorstep Return Pickup & Refunds
            </h3>
            <p>
              Once your return request is approved, our courier partner will pick up the package from your address. Refunds are credited within 3-5 working days after quality inspection.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
