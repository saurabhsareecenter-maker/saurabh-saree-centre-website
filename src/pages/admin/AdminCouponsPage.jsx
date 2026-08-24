import React, { useState, useEffect } from 'react';
import { Ticket, Plus, Trash2, X, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const AdminCouponsPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    code: '',
    discountType: 'percent',
    discountValue: 10,
    minOrderValue: 999,
    maxDiscount: 1000
  });

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('vanya_admin_token');
      const res = await fetch('/api/admin/coupons', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setCoupons(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('vanya_admin_token');
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchCoupons();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600 }}>Coupon & Promo Manager</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Create discount promo codes validated securely by backend.</p>
        </div>

        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
          <Plus size={18} /> CREATE NEW COUPON
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {coupons.map(cpn => (
          <div key={cpn.id} style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-brand-primary)', letterSpacing: '0.05em' }}>
                {cpn.code}
              </span>
              <span className="badge badge-sale" style={{ backgroundColor: '#2E7D32' }}>ACTIVE</span>
            </div>

            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
              {cpn.discount_type === 'percent' ? `${cpn.discount_value}% OFF` : `₹${cpn.discount_value} FLAT OFF`}
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span>• Minimum Order Value: {formatCurrency(cpn.min_order_value)}</span>
              <span>• Max Discount Limit: {formatCurrency(cpn.max_discount)}</span>
              <span>• Times Used By Customers: <strong>{cpn.times_used}</strong></span>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)} style={{ zIndex: 1200 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '440px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', padding: '2rem', position: 'relative' }}>
            <button onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={20} />
            </button>

            <h3 className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 600, marginBottom: '1.25rem' }}>Create Promo Code</h3>

            <form onSubmit={handleCreateCoupon} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="input-group">
                <label className="input-label">Coupon Code (e.g. FESTIVE20) *</label>
                <input type="text" required className="input-field" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="input-group">
                  <label className="input-label">Discount Type</label>
                  <select className="input-field" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Value *</label>
                  <input type="number" required className="input-field" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="input-group">
                  <label className="input-label">Min Order (₹)</label>
                  <input type="number" className="input-field" value={form.minOrderValue} onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="input-label">Max Discount (₹)</label>
                  <input type="number" className="input-field" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '0.5rem' }}>
                SAVE PROMO CODE
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
