import React, { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Clock, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { WhatsAppIcon } from '../../components/common/WhatsAppIcon';
import { setPageTitle } from '../../utils/formatters';

export const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', query: '' });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setPageTitle("Contact Us — Saurabh Saree Center");
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setForm({ name: '', email: '', phone: '', query: '' });
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <Breadcrumb items={[{ label: 'CONTACT US' }]} />

      <div style={{ maxWidth: '950px', margin: '0 auto' }}>
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          padding: '3rem 2rem',
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 600, color: 'var(--color-brand-primary)' }}>
            We are Here to Help You
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
            Have a question about a saree weave, bridal order, or shipping tracking? Get in touch with us!
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Contact Details Column */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--color-brand-primary)' }}>
              Direct Contact Details
            </h3>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(107, 29, 47, 0.08)', color: 'var(--color-brand-primary)' }}>
                <Phone size={22} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Helpline & Orders</span>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>+91 9044653880</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(107, 29, 47, 0.08)', color: 'var(--color-brand-primary)' }}>
                <Mail size={22} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Email Support</span>
                <div style={{ fontSize: '1rem', fontWeight: 700 }}>saurabhsareecenter@gmail.com</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ padding: '0.65rem', borderRadius: '50%', backgroundColor: 'rgba(37, 211, 102, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <WhatsAppIcon size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>WhatsApp Instant Chat</span>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#25D366' }}>+91 9044653880</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(107, 29, 47, 0.08)', color: 'var(--color-brand-primary)' }}>
                <Clock size={22} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Support Hours</span>
                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Monday – Sunday: 10:00 AM – 9:00 PM</div>
              </div>
            </div>
          </div>

          {/* Contact Form Column */}
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '2rem' }}>
            <h3 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--color-brand-primary)', marginBottom: '1rem' }}>
              Send Us a Message
            </h3>

            {submitted && (
              <div style={{ backgroundColor: 'rgba(76, 175, 80, 0.12)', border: '1px solid #4CAF50', color: '#2E7D32', padding: '0.85rem', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={18} /> Thank you! Your query has been sent. We will contact you shortly.
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="input-group">
                <label className="input-label">Your Full Name</label>
                <input type="text" required className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter your name" />
              </div>

              <div className="input-group">
                <label className="input-label">Email Address</label>
                <input type="email" required className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="saurabhsareecenter@gmail.com" />
              </div>

              <div className="input-group">
                <label className="input-label">Phone Number</label>
                <input type="tel" required className="input-field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 9044653880" />
              </div>

              <div className="input-group">
                <label className="input-label">Your Message / Query</label>
                <textarea required className="input-field" rows={4} value={form.query} onChange={(e) => setForm({ ...form, query: e.target.value })} placeholder="How can we help you?" style={{ resize: 'vertical' }} />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: '0.5rem' }}>
                SEND MESSAGE <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
