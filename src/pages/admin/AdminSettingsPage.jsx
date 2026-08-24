import React, { useState, useEffect } from 'react';
import { Settings, Save, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const AdminSettingsPage = () => {
  const [settings, setSettings] = useState({
    storeName: 'Saurabh Saree Center',
    contactEmail: 'saurabhsareecenter@gmail.com',
    contactPhone: '+91 9044653880',
    address: 'Saurabh Saree Center, India',
    freeShippingThreshold: 999,
    standardShippingFee: 99,
    expressShippingFee: 199,
    codEnabled: true,
    taxPercent: 5
  });

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem('vanya_admin_token');
        const res = await fetch('/api/admin/settings', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setSettings(data);
      } catch (e) {
        console.error(e);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    try {
      const token = localStorage.getItem('vanya_admin_token');
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '750px' }}>
      <div>
        <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600 }}>Global Store Configuration</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Configure shipping thresholds, delivery charges, COD settings, and store contact info.</p>
      </div>

      {success && (
        <div style={{ backgroundColor: 'rgba(76, 175, 80, 0.12)', border: '1px solid #4CAF50', color: '#2E7D32', padding: '0.85rem', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> Store settings updated successfully! Changes reflected live on customer website.
        </div>
      )}

      <form onSubmit={handleSave} style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Store Info */}
        <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem' }}>
          Store Contact Info
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="input-group">
            <label className="input-label">Brand Name</label>
            <input type="text" className="input-field" value={settings.storeName} onChange={(e) => setSettings({ ...settings, storeName: e.target.value })} />
          </div>

          <div className="input-group">
            <label className="input-label">Support Email</label>
            <input type="email" className="input-field" value={settings.contactEmail} onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })} />
          </div>

          <div className="input-group" style={{ gridColumn: 'span 2' }}>
            <label className="input-label">Support Phone Helpline</label>
            <input type="text" className="input-field" value={settings.contactPhone} onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })} />
          </div>
        </div>

        {/* Shipping Configuration */}
        <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem', marginTop: '1rem' }}>
          Shipping Rules & Rates
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
          <div className="input-group">
            <label className="input-label">Free Shipping Limit (₹)</label>
            <input type="number" className="input-field" value={settings.freeShippingThreshold} onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })} />
          </div>

          <div className="input-group">
            <label className="input-label">Standard Shipping Fee (₹)</label>
            <input type="number" className="input-field" value={settings.standardShippingFee} onChange={(e) => setSettings({ ...settings, standardShippingFee: Number(e.target.value) })} />
          </div>

          <div className="input-group">
            <label className="input-label">Express Shipping Fee (₹)</label>
            <input type="number" className="input-field" value={settings.expressShippingFee} onChange={(e) => setSettings({ ...settings, expressShippingFee: Number(e.target.value) })} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={settings.codEnabled} onChange={(e) => setSettings({ ...settings, codEnabled: e.target.checked })} accentColor="var(--color-brand-primary)" />
            <span>Enable Cash on Delivery (COD) Option</span>
          </label>
        </div>

        <button type="submit" disabled={saving} className="btn btn-primary btn-lg" style={{ marginTop: '1rem' }}>
          <Save size={18} /> {saving ? 'SAVING...' : 'SAVE STORE CONFIGURATION'}
        </button>

      </form>
    </div>
  );
};
