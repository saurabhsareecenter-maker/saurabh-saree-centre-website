import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, ShoppingBag, ShoppingCart, Users, AlertTriangle, CheckCircle2, Clock, ArrowRight, DollarSign 
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem('vanya_admin_token');
        const res = await fetch('/api/admin/dashboard', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const json = await res.json();
        if (res.ok) setData(json);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem 0' }}>Loading Dashboard Analytics...</div>;
  }

  if (!data) return null;

  const { sales, products, customers, recentOrders, lowStockVariants, chartData } = data;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Page Title */}
      <div>
        <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600 }}>Executive Store Overview</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Real-time sales, order fulfillment status, inventory alerts, and performance metrics.</p>
      </div>

      {/* Stats Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem'
      }}>
        
        {/* Total Revenue */}
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(107, 29, 47, 0.1)', color: 'var(--color-brand-primary)' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <span className="stat-label">Total Store Revenue</span>
            <h3 className="stat-value">{formatCurrency(sales.totalRevenue)}</h3>
            <span style={{ fontSize: '0.75rem', color: '#2E7D32', fontWeight: 600 }}>Today: {formatCurrency(sales.todaySales)}</span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(197, 160, 89, 0.15)', color: 'var(--color-accent-gold)' }}>
            <ShoppingCart size={24} />
          </div>
          <div>
            <span className="stat-label">Total Orders</span>
            <h3 className="stat-value">{sales.totalOrders} Orders</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Pending: {sales.pendingOrders} | Delivered: {sales.deliveredOrders}</span>
          </div>
        </div>

        {/* Active Products */}
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(41, 37, 36, 0.1)', color: '#1C1917' }}>
            <ShoppingBag size={24} />
          </div>
          <div>
            <span className="stat-label">Product Catalog</span>
            <h3 className="stat-value">{products.activeProducts} Active</h3>
            <span style={{ fontSize: '0.75rem', color: products.outOfStock > 0 ? '#D32F2F' : '#2E7D32', fontWeight: 600 }}>
              Out of Stock: {products.outOfStock} items
            </span>
          </div>
        </div>

        {/* Total Customers */}
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(46, 125, 50, 0.1)', color: '#2E7D32' }}>
            <Users size={24} />
          </div>
          <div>
            <span className="stat-label">Total Customers</span>
            <h3 className="stat-value">{customers.totalCustomers} Buyers</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>New this month: +{customers.newCustomers}</span>
          </div>
        </div>

      </div>

      {/* Main Content Grid: Sales Chart LEFT, Low Stock Alerts RIGHT */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'flex-start' }}>
        
        {/* Sales Trend Chart Container */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Weekly Revenue Trend
              </h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Revenue & Order volume over past 7 days</span>
            </div>
            <span className="badge badge-sale" style={{ backgroundColor: '#2E7D32' }}>+18.4% growth</span>
          </div>

          {/* Clean SVG Bar Chart */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: '220px', paddingTop: '2rem', borderBottom: '1px solid var(--color-border)' }}>
            {chartData.map((d, i) => {
              const maxSales = 45000;
              const heightPct = Math.round((d.sales / maxSales) * 100);
              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', width: '40px' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>₹{(d.sales/1000).toFixed(1)}k</span>
                  <div style={{
                    width: '100%',
                    height: `${heightPct}%`,
                    backgroundColor: i === chartData.length - 1 ? 'var(--color-brand-primary)' : 'var(--color-accent-gold)',
                    borderRadius: '4px 4px 0 0',
                    transition: 'height 0.4s ease'
                  }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Warning Box */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#D32F2F', marginBottom: '1rem' }}>
            <AlertTriangle size={20} />
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 700, textTransform: 'uppercase' }}>
              Low Stock Warnings
            </h3>
          </div>

          {lowStockVariants.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {lowStockVariants.map(v => (
                <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px dashed var(--color-border)', fontSize: '0.825rem' }}>
                  <div>
                    <strong style={{ display: 'block', color: 'var(--color-text-main)' }}>{v.productName}</strong>
                    <span style={{ color: 'var(--color-text-muted)' }}>Size: {v.size} | SKU: {v.sku}</span>
                  </div>
                  <span className="badge badge-sale" style={{ backgroundColor: v.stock === 0 ? '#D32F2F' : '#ED6C02' }}>
                    {v.stock} left
                  </span>
                </div>
              ))}
              <Link to="/admin/inventory" style={{ fontSize: '0.8rem', color: 'var(--color-brand-primary)', fontWeight: 700, textDecoration: 'none', marginTop: '0.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                Open Inventory Manager <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div style={{ fontSize: '0.85rem', color: '#2E7D32', fontStyle: 'italic' }}>
              All product variants are sufficiently stocked!
            </div>
          )}
        </div>

      </div>

      {/* Recent Orders Table */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Recent Customer Orders
          </h3>
          <Link to="/admin/orders" className="btn btn-outline-gold btn-sm">
            VIEW ALL ORDERS <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-bg-primary)', borderBottom: '2px solid var(--color-border)' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Order ID</th>
                <th style={{ padding: '0.75rem 1rem' }}>Customer</th>
                <th style={{ padding: '0.75rem 1rem' }}>Amount</th>
                <th style={{ padding: '0.75rem 1rem' }}>Payment</th>
                <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                <th style={{ padding: '0.75rem 1rem' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(ord => (
                <tr key={ord.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
                    #{ord.order_number}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <strong>{ord.customer_name}</strong>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{ord.customer_email}</span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>
                    {formatCurrency(ord.total_amount)}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span className="badge badge-outline">{ord.payment_method.toUpperCase()} ({ord.payment_status})</span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span className="badge badge-sale" style={{ backgroundColor: ord.order_status === 'Delivered' ? '#2E7D32' : 'var(--color-brand-primary)' }}>
                      {ord.order_status}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <Link to="/admin/orders" className="btn btn-ghost btn-sm" style={{ color: 'var(--color-brand-primary)' }}>
                      Inspect
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .stat-card {
          background-color: #FFFFFF;
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: 1.25rem;
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .stat-icon {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .stat-label {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--color-text-muted);
        }
        .stat-value {
          font-family: var(--font-serif);
          font-size: 1.6rem;
          font-weight: 600;
          line-height: 1.2;
        }
        @media (max-width: 992px) {
          div[style*="grid-template-columns: 2fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
