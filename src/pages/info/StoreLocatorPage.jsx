import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { setPageTitle } from '../../utils/formatters';

export const StoreLocatorPage = () => {
  useEffect(() => {
    setPageTitle("Store Locator & Visit Us — Saurabh Saree Center");
  }, []);

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <Breadcrumb items={[{ label: 'STORE LOCATOR' }]} />

      <div style={{ maxWidth: '850px', margin: '0 auto' }}>
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          padding: '3rem 2rem',
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(107, 29, 47, 0.08)', color: 'var(--color-brand-primary)', display: 'inline-block', marginBottom: '1rem' }}>
            <MapPin size={32} />
          </div>
          <h1 className="font-serif" style={{ fontSize: '2.25rem', fontWeight: 600, color: 'var(--color-brand-primary)' }}>
            Visit Saurabh Saree Center
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
            Experience our exclusive saree collections, bridal lehengas, and handloom fabrics in person.
          </p>
        </div>

        {/* Store Location Card */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          padding: '2rem',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2rem'
        }}>
          <div>
            <h3 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--color-brand-primary)', marginBottom: '1rem' }}>
              Flagship Retail Store
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem', color: 'var(--color-text-main)' }}>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <MapPin size={20} style={{ color: 'var(--color-brand-primary)', flexShrink: 0, marginTop: '3px' }} />
                <div>
                  <strong>Saurabh Saree Center</strong><br />
                  Main Market Road, Uttar Pradesh, India
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <Phone size={20} style={{ color: 'var(--color-brand-primary)', flexShrink: 0 }} />
                <span>Helpline: <strong>+91 9044653880</strong></span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <Mail size={20} style={{ color: 'var(--color-brand-primary)', flexShrink: 0 }} />
                <span>Email: <strong>saurabhsareecenter@gmail.com</strong></span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <Clock size={20} style={{ color: 'var(--color-brand-primary)', flexShrink: 0 }} />
                <span>Store Hours: <strong>10:00 AM – 9:00 PM (Open 7 Days)</strong></span>
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: 'var(--color-bg-primary)', padding: '1.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
            <h4 className="font-serif" style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.5rem' }}>Personal Shopping Assistance</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
              Want to check bridal availability or schedule a virtual video shopping call? Chat with us directly on WhatsApp!
            </p>
            <a
              href="https://wa.me/919044653880?text=Hello%20Saurabh%20Saree%20Center%2C%20I%20would%20like%20to%20inquire%20about%20store%20shopping."
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', backgroundColor: '#25D366', borderColor: '#25D366' }}
            >
              <WhatsAppIcon size={20} /> WHATSAPP ASSISTANCE
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
