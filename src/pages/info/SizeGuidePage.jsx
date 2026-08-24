import React, { useEffect } from 'react';
import { Ruler } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { setPageTitle } from '../../utils/formatters';

export const SizeGuidePage = () => {
  useEffect(() => {
    setPageTitle("Size Guide & Measurements — Saurabh Saree Center");
  }, []);

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <Breadcrumb items={[{ label: 'SIZE GUIDE' }]} />

      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        padding: '3.5rem 2.5rem',
        maxWidth: '850px',
        margin: '0 auto'
      }}>
        <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(107, 29, 47, 0.08)', color: 'var(--color-brand-primary)', display: 'inline-block', marginBottom: '1rem' }}>
          <Ruler size={32} />
        </div>
        <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 600, color: 'var(--color-brand-primary)', marginBottom: '1.5rem' }}>
          Ethnic Wear Size Guide
        </h1>

        <div style={{ fontSize: '0.95rem', color: 'var(--color-text-main)', lineHeight: 1.8, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <section>
            <h3 className="font-serif" style={{ fontSize: '1.4rem', color: 'var(--color-brand-primary)', marginBottom: '1rem' }}>
              Kurtis & Kurta Sets (Bust & Waist Measurements in Inches)
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'center' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--color-bg-primary)', borderBottom: '2px solid var(--color-border)' }}>
                    <th style={{ padding: '0.75rem' }}>Size Tag</th>
                    <th style={{ padding: '0.75rem' }}>Bust (Inches)</th>
                    <th style={{ padding: '0.75rem' }}>Waist (Inches)</th>
                    <th style={{ padding: '0.75rem' }}>Hip (Inches)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}><td>XS</td><td>34"</td><td>30"</td><td>38"</td></tr>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}><td>S</td><td>36"</td><td>32"</td><td>40"</td></tr>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}><td>M</td><td>38"</td><td>34"</td><td>42"</td></tr>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}><td>L</td><td>40"</td><td>36"</td><td>44"</td></tr>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}><td>XL</td><td>42"</td><td>38"</td><td>46"</td></tr>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}><td>XXL</td><td>44"</td><td>40"</td><td>48"</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h3 className="font-serif" style={{ fontSize: '1.4rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              Sarees & Dupattas Standard Dimensions
            </h3>
            <p>
              Standard Saree length is <strong>5.5 Meters</strong> (plus unstitched 0.8 Meter blouse piece included). Handwoven Dupattas measure <strong>2.25 to 2.5 Meters</strong>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
