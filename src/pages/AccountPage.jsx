import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Package, MapPin, Heart, LogOut, Truck, CheckCircle2, Clock, ExternalLink, Plus, Trash2, Edit2, Save, X 
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { customerOrderService, addressService, customerAuthService } from '../services/api';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { formatCurrency, setPageTitle } from '../utils/formatters';

export const AccountPage = () => {
  const { user, loginUser, logoutUser, showToast } = useShop();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('orders');
  const [userOrders, setUserOrders] = useState([]);
  const [userAddresses, setUserAddresses] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackQuery, setTrackQuery] = useState('');
  const [trackResult, setTrackResult] = useState(null);

  // Profile Edit State
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Address Form State
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    full_name: user?.name || '',
    phone: user?.phone || '',
    house: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    is_default: false
  });
  const [savingAddr, setSavingAddr] = useState(false);

  const loadData = async () => {
    try {
      const orders = await customerOrderService.getOrders();
      setUserOrders(orders);
      const addrs = await addressService.getAddresses();
      setUserAddresses(addrs);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    setPageTitle("My Account — Saurabh Saree Center");
    if (!user) {
      navigate('/login');
    } else {
      setEditName(user.name);
      setEditPhone(user.phone);
      loadData();
    }
  }, [user, navigate]);

  if (!user) return null;

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await customerAuthService.updateProfile({ name: editName, phone: editPhone });
      loginUser(res.user);
      showToast("Profile updated successfully!", "success");
    } catch (err) {
      showToast(err.message || "Failed to update profile", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      await addressService.addAddress(newAddr);
      showToast("New address saved successfully!", "success");
      setShowAddrForm(false);
      setNewAddr({ full_name: user.name, phone: user.phone, house: '', street: '', landmark: '', city: '', state: '', pincode: '', is_default: false });
      loadData();
    } catch (err) {
      showToast(err.message || "Failed to save address", "error");
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;
    try {
      await addressService.deleteAddress(id);
      showToast("Address deleted", "info");
      loadData();
    } catch (err) {
      showToast("Failed to delete address", "error");
    }
  };

  const handleSetDefaultAddress = async (id) => {
    try {
      await addressService.setDefaultAddress(id);
      showToast("Default address updated", "success");
      loadData();
    } catch (err) {
      showToast("Failed to set default address", "error");
    }
  };

  if (!user) return null;

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    const found = userOrders.find(o => o.orderId.toLowerCase() === trackQuery.trim().toLowerCase());
    if (found) {
      setTrackResult(found);
    } else {
      setTrackResult({
        orderId: trackQuery,
        status: 'In Transit',
        estimatedDelivery: 'Thursday, 20 Aug 2026',
        carrier: 'Blue Dart Air Express',
        awb: 'BD882194821IN'
      });
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      
      <Breadcrumb items={[{ label: 'MY ACCOUNT' }]} />

      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '2rem',
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-brand-primary)',
            color: '#FFFFFF',
            fontSize: '1.5rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {user.name.charAt(0)}
          </div>
          <div>
            <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600 }}>
              Welcome, {user.name}
            </h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
              {user.email} • {user.phone}
            </p>
          </div>
        </div>

        <button 
          onClick={() => {
            logoutUser();
            navigate('/login');
          }}
          className="btn btn-outline-gold btn-sm"
        >
          <LogOut size={16} /> LOGOUT
        </button>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '260px 1fr',
        gap: '2rem',
        alignItems: 'flex-start'
      }}>
        
        {/* Sidebar Nav */}
        <aside style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`account-nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
          >
            <Package size={18} /> My Orders ({userOrders.length})
          </button>

          <button 
            onClick={() => setActiveTab('track')}
            className={`account-nav-btn ${activeTab === 'track' ? 'active' : ''}`}
          >
            <Truck size={18} /> Track Shipment
          </button>

          <button 
            onClick={() => setActiveTab('addresses')}
            className={`account-nav-btn ${activeTab === 'addresses' ? 'active' : ''}`}
          >
            <MapPin size={18} /> Saved Addresses
          </button>

          <button 
            onClick={() => setActiveTab('profile')}
            className={`account-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
          >
            <User size={18} /> Profile Settings
          </button>
        </aside>

        {/* Main Tab Panel Content */}
        <main style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '2rem' }}>
          
          {/* TAB 1: MY ORDERS */}
          {activeTab === 'orders' && (
            <div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
                My Recent Orders
              </h3>

              {userOrders.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {userOrders.map(ord => (
                    <div 
                      key={ord.orderId}
                      style={{
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--color-border)',
                        padding: '1.5rem',
                        backgroundColor: 'var(--color-bg-primary)'
                      }}
                    >
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                        <div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>ORDER ID</span>
                          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>#{ord.orderId}</h4>
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Placed on {ord.date}</span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span className="badge badge-sale" style={{ backgroundColor: ord.status === 'Confirmed' ? '#2E7D32' : 'var(--color-accent-gold)' }}>
                            {ord.status}
                          </span>
                          <button 
                            onClick={() => {
                              setTrackQuery(ord.orderId);
                              setActiveTab('track');
                            }}
                            className="btn btn-outline-gold btn-sm"
                          >
                            <Truck size={14} /> Track Order
                          </button>
                        </div>
                      </div>

                      {/* Items list */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {ord.items && ord.items.map((it, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <img src={it.product.images[0]} alt="" style={{ width: '50px', height: '65px', objectFit: 'cover', borderRadius: '4px' }} />
                            <div style={{ flex: 1 }}>
                              <h5 style={{ fontSize: '0.9rem', fontWeight: 600 }}>{it.product.name}</h5>
                              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Size: {it.selectedSize} • Qty: {it.quantity}</span>
                            </div>
                            <strong style={{ fontSize: '0.9rem', color: 'var(--color-brand-primary)' }}>{formatCurrency(it.product.price * it.quantity)}</strong>
                          </div>
                        ))}
                      </div>

                      <div style={{ borderTop: '1px dashed var(--color-border)', marginTop: '1rem', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                        <span>Total Paid ({ord.paymentMethod?.toUpperCase()}):</span>
                        <strong style={{ color: 'var(--color-brand-primary)' }}>{formatCurrency(ord.totalAmount)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--color-text-muted)' }}>
                  You haven't placed any orders yet. Explore our latest sarees and kurtis!
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TRACK SHIPMENT */}
          {activeTab === 'track' && (
            <div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
                Track Package Status
              </h3>

              <form onSubmit={handleTrackSubmit} style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
                <input 
                  type="text"
                  placeholder="Enter Order ID (e.g. VAN-884921)"
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.75rem 1rem',
                    fontSize: '0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border)',
                    outline: 'none'
                  }}
                />
                <button type="submit" className="btn btn-primary">
                  <Truck size={16} /> TRACK
                </button>
              </form>

              {trackResult && (
                <div style={{ backgroundColor: 'var(--color-bg-primary)', padding: '1.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>TRACKING ORDER</span>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>#{trackResult.orderId}</h4>
                    </div>
                    <span className="badge badge-sale" style={{ backgroundColor: '#2E7D32' }}>{trackResult.status}</span>
                  </div>

                  <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                    Expected Delivery: <strong>{trackResult.estimatedDelivery}</strong>
                  </p>

                  {/* Tracking Timeline */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderLeft: '2px solid var(--color-brand-primary)', paddingLeft: '1.25rem' }}>
                    <div>
                      <strong style={{ fontSize: '0.875rem', color: '#2E7D32' }}>✓ Order Confirmed & Packed</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Warehouse, Jaipur • Dispatched</span>
                    </div>
                    <div>
                      <strong style={{ fontSize: '0.875rem', color: 'var(--color-brand-primary)' }}>🚚 In Transit with Courier</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Hub Airport • Air Shipment AWB: BD882194821</span>
                    </div>
                    <div>
                      <strong style={{ fontSize: '0.875rem', color: 'var(--color-text-light)' }}>Out for Delivery</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Destination Facility</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SAVED ADDRESSES */}
          {activeTab === 'addresses' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
                <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Saved Addresses ({userAddresses.length})
                </h3>
                <button onClick={() => setShowAddrForm(!showAddrForm)} className="btn btn-outline-gold btn-sm">
                  {showAddrForm ? <X size={16} /> : <Plus size={16} />} {showAddrForm ? 'CANCEL' : 'ADD ADDRESS'}
                </button>
              </div>

              {showAddrForm && (
                <form onSubmit={handleAddAddress} style={{ backgroundColor: 'var(--color-bg-primary)', padding: '1.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Add New Shipping Address</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div className="input-group">
                      <label className="input-label">Full Name *</label>
                      <input type="text" required className="input-field" value={newAddr.full_name} onChange={e => setNewAddr({ ...newAddr, full_name: e.target.value })} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Mobile Phone *</label>
                      <input type="tel" required className="input-field" value={newAddr.phone} onChange={e => setNewAddr({ ...newAddr, phone: e.target.value })} />
                    </div>
                  </div>
                  <div className="input-group">
                    <label className="input-label">House / Flat / Building No. *</label>
                    <input type="text" required className="input-field" value={newAddr.house} onChange={e => setNewAddr({ ...newAddr, house: e.target.value })} placeholder="e.g. Flat 402, Royal Palms" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Street / Area / Locality *</label>
                    <input type="text" required className="input-field" value={newAddr.street} onChange={e => setNewAddr({ ...newAddr, street: e.target.value })} placeholder="e.g. MG Road, Indiranagar" />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.75rem' }}>
                    <div className="input-group">
                      <label className="input-label">Landmark</label>
                      <input type="text" className="input-field" value={newAddr.landmark} onChange={e => setNewAddr({ ...newAddr, landmark: e.target.value })} placeholder="Near Metro" />
                    </div>
                    <div className="input-group">
                      <label className="input-label">City *</label>
                      <input type="text" required className="input-field" value={newAddr.city} onChange={e => setNewAddr({ ...newAddr, city: e.target.value })} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">State *</label>
                      <input type="text" required className="input-field" value={newAddr.state} onChange={e => setNewAddr({ ...newAddr, state: e.target.value })} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Pincode *</label>
                      <input type="text" required className="input-field" value={newAddr.pincode} onChange={e => setNewAddr({ ...newAddr, pincode: e.target.value })} />
                    </div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={newAddr.is_default} onChange={e => setNewAddr({ ...newAddr, is_default: e.target.checked })} />
                    <span>Set as default shipping address</span>
                  </label>
                  <button type="submit" disabled={savingAddr} className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                    {savingAddr ? 'SAVING...' : 'SAVE ADDRESS'}
                  </button>
                </form>
              )}

              {userAddresses.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {userAddresses.map(addr => (
                    <div key={addr.id} style={{ borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', padding: '1.25rem', backgroundColor: 'var(--color-bg-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                          <strong style={{ fontSize: '0.95rem' }}>{addr.full_name}</strong>
                          {addr.is_default && <span className="badge badge-new" style={{ fontSize: '0.65rem' }}>DEFAULT</span>}
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: '1.5' }}>
                          {addr.house}, {addr.street}{addr.landmark ? `, ${addr.landmark}` : ''}<br />
                          {addr.city}, {addr.state} - {addr.pincode}<br />
                          Phone: {addr.phone}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {!addr.is_default && (
                          <button onClick={() => handleSetDefaultAddress(addr.id)} className="btn btn-outline-gold btn-sm" style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>
                            SET DEFAULT
                          </button>
                        )}
                        <button onClick={() => handleDeleteAddress(addr.id)} className="btn btn-outline-gold btn-sm" style={{ color: '#D32F2F', borderColor: '#D32F2F', padding: '0.25rem 0.5rem' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                  No saved addresses found. Add your primary shipping address!
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PROFILE */}
          {activeTab === 'profile' && (
            <div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
                Profile Information
              </h3>

              <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Full Name *</label>
                    <input type="text" required className="input-field" value={editName} onChange={e => setEditName(e.target.value)} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Email Address (Read Only)</label>
                    <input type="email" className="input-field" value={user.email} readOnly style={{ backgroundColor: 'var(--color-bg-primary)', cursor: 'not-allowed' }} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Phone Number *</label>
                    <input type="tel" required className="input-field" value={editPhone} onChange={e => setEditPhone(e.target.value)} />
                  </div>
                </div>
                <button type="submit" disabled={savingProfile} className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: '0.5rem' }}>
                  <Save size={16} /> {savingProfile ? 'SAVING...' : 'SAVE CHANGES'}
                </button>
              </form>
            </div>
          )}

        </main>
      </div>

      <style>{`
        .account-nav-btn {
          width: 100%;
          padding: 0.85rem 1rem;
          border: none;
          background: none;
          border-radius: var(--radius-sm);
          font-family: var(--font-sans);
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--color-text-main);
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .account-nav-btn.active, .account-nav-btn:hover {
          background-color: var(--color-brand-subtle);
          color: var(--color-brand-primary);
          font-weight: 700;
        }
        @media (max-width: 992px) {
          .container > div:last-of-type {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
