import React, { useEffect } from 'react';
import { Truck, ShieldCheck, Clock } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { setPageTitle } from '../../utils/formatters';

export const ShippingPolicyPage = () => {
  useEffect(() => {
    setPageTitle("Shipping & Delivery Policy — Saurabh Saree Center");
  }, []);

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <Breadcrumb items={[{ label: 'SHIPPING POLICY' }]} />

      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        padding: '3.5rem 2.5rem',
        maxWidth: '850px',
        margin: '0 auto'
      }}>
        <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(107, 29, 47, 0.08)', color: 'var(--color-brand-primary)', display: 'inline-block', marginBottom: '1rem' }}>
          <Truck size={32} />
        </div>
        <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 600, color: 'var(--color-brand-primary)', marginBottom: '1.5rem' }}>
          Shipping & Delivery Policy
        </h1>

        <div style={{ fontSize: '0.95rem', color: 'var(--color-text-main)', lineHeight: 1.8, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', margin: '0.5rem 0' }}>
            <div style={{ padding: '1.25rem', backgroundColor: 'var(--color-bg-primary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
              <h4 style={{ color: 'var(--color-brand-primary)', margin: 0, fontWeight: 700 }}>FREE Shipping</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem', margin: 0 }}>
                Free standard shipping across India on all orders exceeding ₹999.
              </p>
            </div>

            <div style={{ padding: '1.25rem', backgroundColor: 'var(--color-bg-primary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
              <h4 style={{ color: 'var(--color-brand-primary)', margin: 0, fontWeight: 700 }}>Express Delivery</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem', margin: 0 }}>
                Priority dispatch available for festive & wedding urgent delivery requests.
              </p>
            </div>
          </div>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              1. Delivery Timelines
            </h3>
            <p>
              Orders are dispatched within 24 to 48 hours. Standard transit takes 3 to 5 business days depending on pincode location.
            </p>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              2. Order Tracking
            </h3>
            <p>
              Once your shipment is dispatched, you will receive a tracking link via SMS/Email to track your package in real-time.
            </p>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              3. Payment Methods & Processing
            </h3>
            <p>
              We accept 100% secure online payments via UPI (GPay, PhonePe, Paytm), Credit Cards, Debit Cards, and Net Banking. Cash on Delivery is currently disabled.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
