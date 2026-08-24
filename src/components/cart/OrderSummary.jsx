import React, { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import { formatCurrency } from '../../utils/formatters';
import { Tag, ShieldCheck, Truck, Check } from 'lucide-react';

export const OrderSummary = ({ onProceedCheckout, isCheckoutPage = false }) => {
  const { 
    cartSubtotal, 
    cartMrpTotal, 
    cartDiscount, 
    couponDiscountAmount, 
    shippingFee, 
    cartTotal,
    appliedCoupon,
    handleApplyCoupon,
    removeCoupon 
  } = useShop();

  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);

  const onApply = async (e) => {
    e.preventDefault();
    if (!couponCode) return;
    setLoading(true);
    await handleApplyCoupon(couponCode);
    setLoading(false);
    setCouponCode('');
  };

  const freeShippingThreshold = 999;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);
  const freeShippingPercent = Math.min(100, Math.round((cartSubtotal / freeShippingThreshold) * 100));

  return (
    <div style={{
      backgroundColor: '#FFFFFF',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--color-border)',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.25rem'
    }}>
      <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
        Order Summary
      </h3>

      {/* Free Shipping Progress Indicator */}
      {!isCheckoutPage && (
        <div style={{ backgroundColor: 'var(--color-bg-primary)', padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>
            <Truck size={16} style={{ color: 'var(--color-brand-primary)' }} />
            {remainingForFreeShipping > 0 ? (
              <span>Add <strong>{formatCurrency(remainingForFreeShipping)}</strong> more for FREE Shipping!</span>
            ) : (
              <span style={{ color: 'var(--color-success)' }}>🎉 Congratulations! You unlocked FREE Express Shipping!</span>
            )}
          </div>
          <div style={{ width: '100%', height: '6px', backgroundColor: '#E8E2D9', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${freeShippingPercent}%`, height: '100%', backgroundColor: freeShippingPercent === 100 ? '#4CAF50' : 'var(--color-brand-primary)', transition: 'width 0.4s ease' }} />
          </div>
        </div>
      )}

      {/* Coupon Application Box */}
      <div>
        {appliedCoupon ? (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.65rem 0.85rem',
            backgroundColor: 'rgba(76, 175, 80, 0.08)',
            border: '1px dashed #4CAF50',
            borderRadius: 'var(--radius-sm)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#2E7D32', fontWeight: 600 }}>
              <Tag size={16} />
              <span>Coupon <strong>{appliedCoupon.code}</strong> Applied</span>
            </div>
            <button 
              onClick={removeCoupon}
              style={{ background: 'none', border: 'none', color: '#D32F2F', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
            >
              Remove
            </button>
          </div>
        ) : (
          <form onSubmit={onApply} style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text"
              placeholder="Promo Code (e.g. VANYA10)"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              style={{
                flex: 1,
                padding: '0.6rem 0.85rem',
                fontSize: '0.85rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)',
                outline: 'none',
                fontFamily: 'var(--font-sans)',
                textTransform: 'uppercase'
              }}
            />
            <button 
              type="submit"
              disabled={loading || !couponCode}
              className="btn btn-gold btn-sm"
            >
              {loading ? '...' : 'APPLY'}
            </button>
          </form>
        )}
      </div>

      {/* Price Calculations */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Bag Total (MRP)</span>
          <span style={{ textDecoration: 'line-through' }}>{formatCurrency(cartMrpTotal)}</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2E7D32' }}>
          <span>Product Discount</span>
          <span>-{formatCurrency(cartDiscount)}</span>
        </div>

        {couponDiscountAmount > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2E7D32', fontWeight: 600 }}>
            <span>Coupon Discount ({appliedCoupon?.code})</span>
            <span>-{formatCurrency(couponDiscountAmount)}</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Estimated Shipping</span>
          <span>{shippingFee === 0 ? <strong style={{ color: '#2E7D32' }}>FREE</strong> : formatCurrency(shippingFee)}</span>
        </div>

        <div style={{ borderTop: '1px dashed var(--color-border)', paddingTop: '0.75rem', marginTop: '0.25rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
          <span>Total Amount</span>
          <span>{formatCurrency(cartTotal)}</span>
        </div>
      </div>

      {/* Proceed CTA */}
      {onProceedCheckout && (
        <button 
          onClick={onProceedCheckout}
          className="btn btn-primary btn-block btn-lg"
          style={{ marginTop: '0.5rem' }}
        >
          PROCEED TO CHECKOUT
        </button>
      )}

      {/* Assurance Tag */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'center', marginTop: '0.25rem' }}>
        <ShieldCheck size={14} style={{ color: 'var(--color-accent-gold)' }} />
        <span>100% Safe & Secure Payment Guarantee</span>
      </div>

    </div>
  );
};
