import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, Lock, CheckCircle2, QrCode, CreditCard, Landmark, Truck, ArrowLeft, ChevronRight, Sparkles 
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { orderService, addressService } from '../services/api';
import { OrderSummary } from '../components/cart/OrderSummary';
import { formatCurrency, setPageTitle } from '../utils/formatters';

export const CheckoutPage = () => {
  const { cart, cartTotal, clearCart, user, showToast } = useShop();
  const navigate = useNavigate();

  // Form Fields
  const [formData, setFormData] = useState({
    fullName: user ? user.name : '',
    email: user ? user.email : '',
    phone: user ? user.phone : '',
    house: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    pincode: ''
  });

  const [shippingMethod, setShippingMethod] = useState('standard'); // 'standard' | 'express'
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking' | 'cod'
  const [upiApp, setUpiApp] = useState('gpay');
  const [cardDetails, setCardDetails] = useState({ number: '4532 •••• •••• 8821', expiry: '08/29', cvv: '•••', name: user ? user.name : 'Customer' });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    setPageTitle("Checkout — Saurabh Saree Center");
    if (user) {
      const loadDefaultAddress = async () => {
        try {
          const addrs = await addressService.getAddresses();
          if (addrs && addrs.length > 0) {
            const def = addrs.find(a => a.is_default) || addrs[0];
            setFormData(prev => ({
              ...prev,
              fullName: def.full_name || user.name,
              phone: def.phone || user.phone,
              email: user.email,
              house: def.house || '',
              street: def.street || '',
              landmark: def.landmark || '',
              city: def.city || '',
              state: def.state || '',
              pincode: def.pincode || ''
            }));
          }
        } catch (e) {}
      };
      loadDefaultAddress();
    }
  }, [user]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.pincode || !formData.house) {
      showToast("Please fill in all required shipping fields", "error");
      return;
    }

    setIsSubmitting(true);

    const orderData = {
      customer: formData,
      items: cart,
      paymentMethod,
      shippingMethod,
      totalAmount: cartTotal + (shippingMethod === 'express' ? 99 : 0)
    };

    try {
      const res = await orderService.placeOrder(orderData);
      setIsSubmitting(false);
      clearCart();
      setConfirmedOrder(res);
      showToast("Order placed successfully! 🎉", "success");
    } catch (err) {
      setIsSubmitting(false);
      const msg = err.message || "Not in Stock: Sorry, this product is currently out of stock. Please remove it from your cart to continue.";
      const alertMsg = msg.includes("Not in Stock") ? msg : `Not in Stock\n\n${msg}`;
      alert(alertMsg);
      showToast("Not in Stock: Please remove out-of-stock items from your cart", "error");
    }
  };

  if (confirmedOrder) {
    return (
      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
        <div style={{
          maxWidth: '650px',
          margin: '0 auto',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          padding: '3rem 2rem',
          boxShadow: 'var(--shadow-md)',
          animation: 'slideUp 0.4s ease'
        }}>
          <div style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            backgroundColor: 'rgba(76, 175, 80, 0.12)',
            color: '#2E7D32',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.25rem'
          }}>
            <CheckCircle2 size={42} />
          </div>

          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-accent-gold)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
            THANK YOU FOR YOUR PURCHASE
          </span>
          <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 500, marginTop: '0.25rem' }}>
            Order Confirmed!
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginTop: '0.5rem' }}>
            Order ID: <strong style={{ color: 'var(--color-brand-primary)' }}>#{confirmedOrder.orderId}</strong>
          </p>

          <div style={{
            backgroundColor: 'var(--color-bg-primary)',
            borderRadius: 'var(--radius-sm)',
            padding: '1.25rem',
            margin: '2rem 0',
            textAlign: 'left',
            fontSize: '0.875rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Expected Delivery Date:</span>
              <strong style={{ color: '#2E7D32' }}>{confirmedOrder.estimatedDelivery}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Deliver To:</span>
              <strong>{formData.fullName}, {formData.city} ({formData.pincode})</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Payment Mode:</span>
              <strong style={{ textTransform: 'uppercase' }}>{paymentMethod}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '0.6rem', marginTop: '0.25rem', fontSize: '1rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
              <span>Total Paid:</span>
              <span>{formatCurrency(confirmedOrder.totalAmount)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/account" className="btn btn-primary btn-lg">
              VIEW MY ORDERS
            </Link>
            <Link to="/shop" className="btn btn-secondary btn-lg">
              CONTINUE SHOPPING
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h2 className="font-serif" style={{ fontSize: '2.25rem' }}>Your Bag is Empty</h2>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem', marginBottom: '2rem' }}>
          Please add items to your bag before proceeding to checkout.
        </p>
        <Link to="/shop" className="btn btn-primary">
          EXPLORE COLLECTIONS
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1.5rem 0',
        borderBottom: '1px solid var(--color-border)',
        marginBottom: '2.5rem'
      }}>
        <Link to="/cart" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-main)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
          <ArrowLeft size={18} /> Back to Bag
        </Link>

        <span className="font-serif" style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--color-brand-primary)', letterSpacing: '0.1em' }}>
          VANYA
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
          <Lock size={14} style={{ color: 'var(--color-accent-gold)' }} />
          <span>256-Bit Encrypted Checkout</span>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 400px',
        gap: '3rem',
        alignItems: 'flex-start'
      }}>
        
        {/* Left Form Column */}
        <form onSubmit={handlePlaceOrder} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Section 1: Customer Info */}
          <div style={{ backgroundColor: '#FFFFFF', padding: '1.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--color-brand-primary)', color: '#FFF', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</span>
              Customer Contact Information
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group">
                <label className="input-label">Full Name *</label>
                <input 
                  type="text" 
                  name="fullName"
                  required
                  className="input-field" 
                  value={formData.fullName} 
                  onChange={handleInputChange} 
                />
              </div>

              <div className="input-group">
                <label className="input-label">Mobile Number *</label>
                <input 
                  type="tel" 
                  name="phone"
                  required
                  className="input-field" 
                  value={formData.phone} 
                  onChange={handleInputChange} 
                />
              </div>

              <div className="input-group" style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Email Address *</label>
                <input 
                  type="email" 
                  name="email"
                  required
                  className="input-field" 
                  value={formData.email} 
                  onChange={handleInputChange} 
                />
              </div>
            </div>
          </div>

          {/* Section 2: Delivery Address */}
          <div style={{ backgroundColor: '#FFFFFF', padding: '1.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--color-brand-primary)', color: '#FFF', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</span>
              Shipping & Delivery Address
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group" style={{ gridColumn: 'span 2' }}>
                <label className="input-label">House / Flat No. & Building *</label>
                <input 
                  type="text" 
                  name="house"
                  required
                  className="input-field" 
                  value={formData.house} 
                  onChange={handleInputChange} 
                />
              </div>

              <div className="input-group" style={{ gridColumn: 'span 2' }}>
                <label className="input-label">Street Address & Area *</label>
                <input 
                  type="text" 
                  name="street"
                  required
                  className="input-field" 
                  value={formData.street} 
                  onChange={handleInputChange} 
                />
              </div>

              <div className="input-group">
                <label className="input-label">Landmark (Optional)</label>
                <input 
                  type="text" 
                  name="landmark"
                  className="input-field" 
                  value={formData.landmark} 
                  onChange={handleInputChange} 
                />
              </div>

              <div className="input-group">
                <label className="input-label">Pincode *</label>
                <input 
                  type="text" 
                  name="pincode"
                  required
                  maxLength={6}
                  className="input-field" 
                  value={formData.pincode} 
                  onChange={handleInputChange} 
                />
              </div>

              <div className="input-group">
                <label className="input-label">City *</label>
                <input 
                  type="text" 
                  name="city"
                  required
                  className="input-field" 
                  value={formData.city} 
                  onChange={handleInputChange} 
                />
              </div>

              <div className="input-group">
                <label className="input-label">State *</label>
                <input 
                  type="text" 
                  name="state"
                  required
                  className="input-field" 
                  value={formData.state} 
                  onChange={handleInputChange} 
                />
              </div>
            </div>
          </div>

          {/* Section 3: Shipping Method */}
          <div style={{ backgroundColor: '#FFFFFF', padding: '1.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--color-brand-primary)', color: '#FFF', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>3</span>
              Select Shipping Option
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                border: shippingMethod === 'standard' ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                backgroundColor: shippingMethod === 'standard' ? 'var(--color-brand-subtle)' : '#FFFFFF',
                cursor: 'pointer'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input type="radio" name="shipping" checked={shippingMethod === 'standard'} onChange={() => setShippingMethod('standard')} accentColor="var(--color-brand-primary)" />
                  <div>
                    <strong style={{ fontSize: '0.9rem', display: 'block' }}>Standard Delivery (Free over ₹999)</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Delivered in 3-5 business days</span>
                  </div>
                </div>
                <strong style={{ color: '#2E7D32' }}>FREE</strong>
              </label>

              <label style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                border: shippingMethod === 'express' ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                backgroundColor: shippingMethod === 'express' ? 'var(--color-brand-subtle)' : '#FFFFFF',
                cursor: 'pointer'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input type="radio" name="shipping" checked={shippingMethod === 'express'} onChange={() => setShippingMethod('express')} accentColor="var(--color-brand-primary)" />
                  <div>
                    <strong style={{ fontSize: '0.9rem', display: 'block' }}>Priority Express Delivery ⚡</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Delivered in 24-48 hours via Air Courier</span>
                  </div>
                </div>
                <strong>₹99</strong>
              </label>
            </div>
          </div>

          {/* Section 4: Payment Method */}
          <div style={{ backgroundColor: '#FFFFFF', padding: '1.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--color-brand-primary)', color: '#FFF', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>4</span>
              Payment Method
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                style={{
                  padding: '0.85rem 0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  border: paymentMethod === 'upi' ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                  backgroundColor: paymentMethod === 'upi' ? 'var(--color-brand-subtle)' : '#FFFFFF',
                  color: paymentMethod === 'upi' ? 'var(--color-brand-primary)' : 'var(--color-text-main)',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <QrCode size={20} /> UPI / QR
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                style={{
                  padding: '0.85rem 0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  border: paymentMethod === 'card' ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                  backgroundColor: paymentMethod === 'card' ? 'var(--color-brand-subtle)' : '#FFFFFF',
                  color: paymentMethod === 'card' ? 'var(--color-brand-primary)' : 'var(--color-text-main)',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <CreditCard size={20} /> Credit/Debit Card
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('netbanking')}
                style={{
                  padding: '0.85rem 0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  border: paymentMethod === 'netbanking' ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                  backgroundColor: paymentMethod === 'netbanking' ? 'var(--color-brand-subtle)' : '#FFFFFF',
                  color: paymentMethod === 'netbanking' ? 'var(--color-brand-primary)' : 'var(--color-text-main)',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <Landmark size={20} /> Net Banking
              </button>
            </div>

            {/* Sub Payment Details UI */}
            {paymentMethod === 'upi' && (
              <div style={{ backgroundColor: 'var(--color-bg-primary)', padding: '1.25rem', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, display: 'block', marginBottom: '0.75rem' }}>Select Instant UPI App:</span>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  {['gpay', 'phonepe', 'paytm'].map(app => (
                    <button
                      key={app}
                      type="button"
                      onClick={() => setUpiApp(app)}
                      style={{
                        padding: '0.5rem 1rem',
                        borderRadius: 'var(--radius-sm)',
                        border: upiApp === app ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                        backgroundColor: '#FFF',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      {app}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {paymentMethod === 'card' && (
              <div style={{ backgroundColor: 'var(--color-bg-primary)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="input-group">
                  <label className="input-label">Card Number</label>
                  <input type="text" className="input-field" value={cardDetails.number} readOnly />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="input-group">
                    <label className="input-label">Expiry</label>
                    <input type="text" className="input-field" value={cardDetails.expiry} readOnly />
                  </div>
                  <div className="input-group">
                    <label className="input-label">CVV</label>
                    <input type="password" className="input-field" value={cardDetails.cvv} readOnly />
                  </div>
                </div>
              </div>
            )}

          </div>

          <button 
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary btn-block btn-lg"
          >
            {isSubmitting ? 'PROCESSING ORDER...' : `PLACE ORDER (${formatCurrency(cartTotal + (shippingMethod === 'express' ? 99 : 0))})`}
          </button>

        </form>

        {/* Right Live Order Summary Column */}
        <aside style={{ position: 'sticky', top: '90px' }}>
          <OrderSummary isCheckoutPage={true} />
        </aside>

      </div>

      <style>{`
        @media (max-width: 992px) {
          .container > div:last-of-type {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
