import React, { useEffect } from 'react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { setPageTitle } from '../../utils/formatters';

export const PrivacyPolicyPage = () => {
  useEffect(() => {
    setPageTitle("Privacy Policy — Saurabh Saree Center");
  }, []);

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <Breadcrumb items={[{ label: 'PRIVACY POLICY' }]} />

      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        padding: '3.5rem 2.5rem',
        maxWidth: '850px',
        margin: '0 auto'
      }}>
        <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 600, color: 'var(--color-brand-primary)', marginBottom: '1.5rem' }}>
          Privacy Policy
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
          Last Updated: August 2026
        </p>

        <div style={{ fontSize: '0.95rem', color: 'var(--color-text-main)', lineHeight: 1.8, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              1. Information We Collect
            </h3>
            <p>
              When you browse or place an order at <strong>Saurabh Saree Center</strong>, we collect essential personal information required to process your transaction and deliver your order safely. This includes your full name, shipping address, contact phone number, email address, and order details.
            </p>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              2. How We Use Your Data
            </h3>
            <p>
              Your information is used strictly for:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
              <li>Processing and fulfilling your apparel orders.</li>
              <li>Providing real-time order tracking updates via SMS, WhatsApp, or Email.</li>
              <li>Customer helpline assistance and return processing.</li>
              <li>Improving website performance and catalog selection.</li>
            </ul>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              3. Data Security & Confidentiality
            </h3>
            <p>
              We implement industry-standard 256-bit encryption protocols to protect your personal and payment data. We do <strong>NOT</strong> sell, rent, or trade your personal information to third-party advertisers.
            </p>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              4. Payment Security
            </h3>
            <p>
              All online payments (UPI, Cards, NetBanking) are processed securely through certified PCI-DSS compliant payment gateways. Saurabh Saree Center does not store credit card details or bank passwords on our servers.
            </p>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.3rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              5. Contact Us
            </h3>
            <p>
              For privacy queries or data removal requests, please contact our support team at <strong>saurabhsareecenter@gmail.com</strong> or call <strong>+91 9044653880</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
