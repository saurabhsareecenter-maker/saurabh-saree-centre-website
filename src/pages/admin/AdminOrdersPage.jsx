import React, { useState, useEffect } from 'react';
import { ShoppingCart, Eye, Truck, CheckCircle2, Clock, Search, X } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('vanya_admin_token');
      const res = await fetch('/api/admin/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setOrders(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    const token = localStorage.getItem('vanya_admin_token');
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ orderStatus: newStatus })
      });
      if (res.ok) {
        fetchOrders();
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(prev => ({ ...prev, order_status: newStatus }));
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredOrders = orders.filter(o => 
    o.order_number.toLowerCase().includes(search.toLowerCase()) || 
    o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
    o.customer_email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      <div>
        <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600 }}>Order Management Center</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Inspect customer orders, track fulfillment states, and update dispatch statuses.</p>
      </div>

      {/* Search Input */}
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
          placeholder="Filter by Order ID (e.g. VAN-884921) or Customer Name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ border: 'none', outline: 'none', width: '100%', fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
        />
      </div>

      {/* Orders Table */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--color-bg-primary)', borderBottom: '2px solid var(--color-border)' }}>
              <th style={{ padding: '0.85rem 1rem' }}>Order ID</th>
              <th style={{ padding: '0.85rem 1rem' }}>Date</th>
              <th style={{ padding: '0.85rem 1rem' }}>Customer</th>
              <th style={{ padding: '0.85rem 1rem' }}>Total Amount</th>
              <th style={{ padding: '0.85rem 1rem' }}>Payment</th>
              <th style={{ padding: '0.85rem 1rem' }}>Order Status</th>
              <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(ord => (
              <tr key={ord.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
                  #{ord.order_number}
                </td>
                <td style={{ padding: '0.85rem 1rem', color: 'var(--color-text-muted)' }}>
                  {new Date(ord.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td style={{ padding: '0.85rem 1rem' }}>
                  <strong>{ord.customer_name}</strong>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{ord.customer_phone}</span>
                </td>
                <td style={{ padding: '0.85rem 1rem', fontWeight: 700 }}>
                  {formatCurrency(ord.total_amount)}
                </td>
                <td style={{ padding: '0.85rem 1rem' }}>
                  <span className="badge badge-outline">{ord.payment_method.toUpperCase()}</span>
                </td>
                <td style={{ padding: '0.85rem 1rem' }}>
                  <select 
                    value={ord.order_status}
                    onChange={(e) => handleUpdateStatus(ord.id, e.target.value)}
                    style={{
                      padding: '0.35rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--color-border)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      backgroundColor: ord.order_status === 'Delivered' ? 'rgba(76, 175, 80, 0.1)' : 'var(--color-brand-subtle)',
                      color: ord.order_status === 'Delivered' ? '#2E7D32' : 'var(--color-brand-primary)',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Processing">Processing</option>
                    <option value="Packed">Packed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
                <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                  <button 
                    onClick={() => setSelectedOrder(ord)}
                    className="btn btn-outline-gold btn-sm"
                  >
                    <Eye size={14} /> View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="modal-backdrop" onClick={() => setSelectedOrder(null)} style={{ zIndex: 1200 }}>
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '650px',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-md)',
              padding: '2rem',
              maxHeight: '90vh',
              overflowY: 'auto',
              position: 'relative'
            }}
          >
            <button onClick={() => setSelectedOrder(null)} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={22} />
            </button>

            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-accent-gold)', letterSpacing: '0.1em' }}>
              ORDER DETAILED INVOICE
            </span>
            <h2 className="font-serif" style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--color-brand-primary)' }}>
              Order #{selectedOrder.order_number}
            </h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              Placed on {new Date(selectedOrder.created_at).toLocaleString()}
            </span>

            {/* Customer & Address Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', backgroundColor: 'var(--color-bg-primary)', padding: '1rem', borderRadius: 'var(--radius-sm)', margin: '1.25rem 0', fontSize: '0.85rem' }}>
              <div>
                <strong>Customer Info:</strong>
                <div>{selectedOrder.customer_name}</div>
                <div>{selectedOrder.customer_email}</div>
                <div>{selectedOrder.customer_phone}</div>
              </div>
              <div>
                <strong>Delivery Address:</strong>
                <div>
                  {(() => {
                    const addr = selectedOrder.shipping_address_json;
                    if (!addr) return 'N/A';
                    if (typeof addr === 'object' && addr !== null) {
                      const parts = [addr.house, addr.street, addr.landmark, addr.city, addr.state, addr.pincode].filter(Boolean);
                      return parts.length > 0 ? parts.join(', ') : JSON.stringify(addr);
                    }
                    if (typeof addr === 'string') {
                      try {
                        const parsed = JSON.parse(addr);
                        if (typeof parsed === 'object' && parsed !== null) {
                          const parts = [parsed.house, parsed.street, parsed.landmark, parsed.city, parsed.state, parsed.pincode].filter(Boolean);
                          return parts.length > 0 ? parts.join(', ') : addr;
                        }
                      } catch (e) {
                        return addr;
                      }
                    }
                    return String(addr);
                  })()}
                </div>
              </div>
            </div>

            {/* Items List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <strong style={{ fontSize: '0.85rem', textTransform: 'uppercase' }}>Purchased Items:</strong>
              {selectedOrder.items && selectedOrder.items.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0', borderBottom: '1px solid var(--color-border)', fontSize: '0.875rem' }}>
                  <div>
                    <strong>{item.product_name}</strong>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                      Size: {item.variant_size} | Color: {item.variant_color} | Qty: {item.quantity}
                    </span>
                  </div>
                  <strong style={{ color: 'var(--color-brand-primary)' }}>{formatCurrency(item.total_price)}</strong>
                </div>
              ))}
            </div>

            {/* Total Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem', backgroundColor: '#FAF8F5', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal:</span> <span>{formatCurrency(selectedOrder.subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2E7D32' }}>
                <span>Discount:</span> <span>-{formatCurrency(selectedOrder.discount_amount)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Shipping ({selectedOrder.shipping_method}):</span> <span>{selectedOrder.shipping_fee === 0 ? 'FREE' : formatCurrency(selectedOrder.shipping_fee)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-brand-primary)', borderTop: '1px solid var(--color-border)', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
                <span>Grand Total:</span> <span>{formatCurrency(selectedOrder.total_amount)}</span>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
