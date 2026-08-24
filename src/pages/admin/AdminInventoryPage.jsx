import React, { useState, useEffect } from 'react';
import { Box, Plus, Minus, History, Search, RefreshCw } from 'lucide-react';

export const AdminInventoryPage = () => {
  const [inventory, setInventory] = useState({ variants: [], logs: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Stock Adjustment Modal
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [adjustQty, setAdjustQty] = useState(5);
  const [reason, setReason] = useState('Stock Replenishment');

  // Set Exact Stock Modal
  const [setExactVariant, setSetExactVariant] = useState(null);
  const [exactStockQty, setExactStockQty] = useState(10);
  const [setReasonText, setSetReasonText] = useState('Physical Stock Audit Count');

  const [notifications, setNotifications] = useState([]);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('vanya_admin_token');
      const res = await fetch('/api/admin/inventory', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setInventory(data);

      const notifRes = await fetch('/api/admin/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        setNotifications(notifData);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    if (!selectedVariant) return;

    const token = localStorage.getItem('vanya_admin_token');
    try {
      const res = await fetch('/api/admin/inventory/adjust', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          variantId: selectedVariant.id,
          changeQty: Number(adjustQty),
          reason
        })
      });

      if (res.ok) {
        setSelectedVariant(null);
        fetchInventory();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSetStock = async (e) => {
    e.preventDefault();
    if (!setExactVariant) return;

    const token = localStorage.getItem('vanya_admin_token');
    try {
      const res = await fetch('/api/admin/inventory/set', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          variantId: setExactVariant.id,
          exactStock: Number(exactStockQty),
          reason: setReasonText
        })
      });

      if (res.ok) {
        setSetExactVariant(null);
        fetchInventory();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleProductAvailability = async (productId, currentInStock) => {
    const token = localStorage.getItem('vanya_admin_token');
    try {
      const res = await fetch(`/api/admin/products/${productId}/availability`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ inStock: !currentInStock })
      });
      if (res.ok) {
        fetchInventory();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredProducts = (inventory.products || []).filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.categoryName && p.categoryName.toLowerCase().includes(search.toLowerCase()))
  );

  const filteredVariants = (inventory.variants || []).filter(v => 
    v.productName.toLowerCase().includes(search.toLowerCase()) || 
    v.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      <div>
        <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600 }}>Product & Variant Inventory Control</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Amazon/Flipkart Style: Control product selling availability and physical variant stock quantities independently.</p>
      </div>

      {/* Search Bar */}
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
          placeholder="Filter by SKU or Product Name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ border: 'none', outline: 'none', width: '100%', fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
        />
      </div>

      {/* PRODUCT SELLING AVAILABILITY CONTROL SECTION */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-border)', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Product Selling Availability Control ({filteredProducts.length} Products)</span>
          <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--color-text-muted)' }}>Selling Availability is Independent from Physical Stock</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-bg-primary)', borderBottom: '2px solid var(--color-border)' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Product Name</th>
                <th style={{ padding: '0.75rem 1rem' }}>Category</th>
                <th style={{ padding: '0.75rem 1rem' }}>Total Physical Stock</th>
                <th style={{ padding: '0.75rem 1rem' }}>Selling Availability Status</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Availability Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(p => {
                const prodVariants = (inventory.variants || []).filter(v => v.product_id === p.id);
                const totalStock = prodVariants.reduce((sum, v) => sum + Number(v.stock), 0);
                const isInStock = p.inStock !== false && p.in_stock !== false;

                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--color-text-main)' }}>{p.name}</td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-muted)' }}>{p.categoryName}</td>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>{totalStock} units across variants</td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span className="badge badge-sale" style={{ backgroundColor: isInStock ? '#2E7D32' : '#D32F2F' }}>
                        {isInStock ? 'IN STOCK (SELLABLE)' : 'OUT OF STOCK (MANUALLY BLOCKED)'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                      <button
                        onClick={() => handleToggleProductAvailability(p.id, isInStock)}
                        className="btn btn-sm"
                        style={{
                          backgroundColor: isInStock ? '#D32F2F' : '#2E7D32',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: 'var(--radius-sm)',
                          padding: '0.3rem 0.75rem',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        {isInStock ? 'MARK OUT OF STOCK' : 'MARK IN STOCK'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Main Grid: Stock Variants Table LEFT, Transaction History RIGHT */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'flex-start' }}>
        
        {/* Variants Inventory Table */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-border)', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase' }}>
            Physical Variant Stock Levels ({filteredVariants.length} Variants)
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-bg-primary)', borderBottom: '2px solid var(--color-border)' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>Product / Variant</th>
                  <th style={{ padding: '0.75rem 1rem' }}>SKU</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Size</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Stock Status</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredVariants.map(v => (
                  <tr key={v.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <strong style={{ display: 'block', color: 'var(--color-text-main)' }}>{v.productName}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Color: {v.color}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{v.sku}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>{v.size}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span className="badge badge-sale" style={{ backgroundColor: v.stock === 0 ? '#D32F2F' : (v.stock <= 5 ? '#ED6C02' : '#2E7D32') }}>
                        {v.stock} units
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={() => { setSelectedVariant(v); setAdjustQty(5); }}
                          className="btn btn-outline-gold btn-sm"
                          title="Adjust stock (+ to add, - to subtract)"
                        >
                          Adjust (+/-)
                        </button>
                        <button 
                          onClick={() => { setSetExactVariant(v); setExactStockQty(v.stock); }}
                          className="btn btn-primary btn-sm"
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                          title="Set exact stock count directly"
                        >
                          Set Stock (=)
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Transaction History Log */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
            <History size={18} style={{ color: 'var(--color-brand-primary)' }} />
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase' }}>
              Stock Activity Log
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '500px', overflowY: 'auto' }}>
            {inventory.logs.map(log => (
              <div key={log.id} style={{ fontSize: '0.8rem', padding: '0.6rem', borderRadius: '4px', backgroundColor: 'var(--color-bg-primary)', border: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                  <span style={{ fontWeight: 700, color: log.change_qty >= 0 ? '#2E7D32' : '#D32F2F' }}>
                    {log.change_qty > 0 ? `+${log.change_qty}` : log.change_qty} Units
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                    {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div style={{ color: 'var(--color-text-muted)' }}>{log.reason}</div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Out of Stock Customer Notification Requests */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-border)', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Customer Stock Notification Requests ({notifications.length})</span>
          <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--color-text-muted)' }}>Auto-stored in PostgreSQL</span>
        </div>

        {notifications.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--color-bg-primary)', borderBottom: '2px solid var(--color-border)' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>Product Name</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Variant Size</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Contact Email / Phone</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Requested Date</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map(n => (
                  <tr key={n.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{n.product_name}</td>
                    <td style={{ padding: '0.75rem 1rem' }}><span className="badge badge-new">{n.variant_size}</span></td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--color-brand-primary)', fontWeight: 600 }}>{n.contact_info}</td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>{new Date(n.created_at).toLocaleString()}</td>
                    <td style={{ padding: '0.75rem 1rem' }}><span className="badge badge-sale" style={{ backgroundColor: '#2E7D32' }}>Active</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
            No out-of-stock notification requests submitted yet.
          </div>
        )}
      </div>

      {/* Adjust Stock Relative Modal */}
      {selectedVariant && (
        <div className="modal-backdrop" onClick={() => setSelectedVariant(null)} style={{ zIndex: 1200 }}>
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '420px',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-md)',
              padding: '2rem'
            }}
          >
            <h3 className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>
              Adjust Inventory Stock (+/-)
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
              {selectedVariant.productName} ({selectedVariant.size}) • SKU: {selectedVariant.sku} • Current: <strong>{selectedVariant.stock} units</strong>
            </p>

            <form onSubmit={handleAdjustStock} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="input-group">
                <label className="input-label">Stock Change Qty (+ to add, - to subtract) *</label>
                <input 
                  type="number" required className="input-field"
                  value={adjustQty} onChange={(e) => setAdjustQty(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label className="input-label">Reason for Adjustment *</label>
                <input 
                  type="text" required className="input-field"
                  value={reason} onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Stock Arrival from Factory"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setSelectedVariant(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                  CANCEL
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  CONFIRM ADJUSTMENT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Set Exact Stock Modal */}
      {setExactVariant && (
        <div className="modal-backdrop" onClick={() => setSetExactVariant(null)} style={{ zIndex: 1200 }}>
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '420px',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-md)',
              padding: '2rem'
            }}
          >
            <h3 className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>
              Set Exact Stock Count (=)
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
              {setExactVariant.productName} ({setExactVariant.size}) • SKU: {setExactVariant.sku} • Current: <strong>{setExactVariant.stock} units</strong>
            </p>

            <form onSubmit={handleSetStock} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="input-group">
                <label className="input-label">New Exact Stock Quantity *</label>
                <input 
                  type="number" min="0" required className="input-field"
                  value={exactStockQty} onChange={(e) => setExactStockQty(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label className="input-label">Reason / Audit Note *</label>
                <input 
                  type="text" required className="input-field"
                  value={setReasonText} onChange={(e) => setSetReasonText(e.target.value)}
                  placeholder="e.g. Physical Stock Verification"
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setSetExactVariant(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                  CANCEL
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  SAVE EXACT STOCK
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 992px) {
          div[style*="grid-template-columns: 2fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
