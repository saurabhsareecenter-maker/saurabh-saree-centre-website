import React, { useState, useEffect } from 'react';
import { Users, Search, ShoppingBag, Mail, Phone } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('vanya_admin_token');
        const res = await fetch('/api/admin/customers', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setCustomers(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600 }}>Customer Directory</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Inspect customer spending metrics, total orders, and contact profiles.</p>
      </div>

      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--color-border)',
        padding: '0.85rem 1.25rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem'
      }}>
        <Search size={18} style={{ color: 'var(--color-text-muted)' }} />
        <input 
          type="text"
          placeholder="Filter customers by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ border: 'none', outline: 'none', width: '100%', fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
        />
      </div>

      <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--color-bg-primary)', borderBottom: '2px solid var(--color-border)' }}>
              <th style={{ padding: '0.85rem 1rem' }}>Customer Profile</th>
              <th style={{ padding: '0.85rem 1rem' }}>Contact Info</th>
              <th style={{ padding: '0.85rem 1rem' }}>Total Orders</th>
              <th style={{ padding: '0.85rem 1rem' }}>Total Lifetime Spend</th>
              <th style={{ padding: '0.85rem 1rem' }}>Joined Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.85rem 1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--color-brand-subtle)', color: 'var(--color-brand-primary)', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {c.name.charAt(0)}
                    </div>
                    <strong>{c.name}</strong>
                  </div>
                </td>
                <td style={{ padding: '0.85rem 1rem' }}>
                  <div>{c.email}</div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{c.phone}</span>
                </td>
                <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{c.total_orders} orders</td>
                <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
                  {formatCurrency(c.total_spent)}
                </td>
                <td style={{ padding: '0.85rem 1rem', color: 'var(--color-text-muted)' }}>
                  {new Date(c.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
