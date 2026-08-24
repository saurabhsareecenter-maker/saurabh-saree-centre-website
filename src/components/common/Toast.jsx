import React from 'react';
import { useShop } from '../../context/ShopContext';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export const Toast = () => {
  const { toasts } = useShop();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className="toast">
          {toast.type === 'success' && <CheckCircle2 size={18} style={{ color: '#4CAF50' }} />}
          {toast.type === 'error' && <AlertCircle size={18} style={{ color: '#FF5252' }} />}
          {toast.type === 'info' && <Info size={18} style={{ color: 'var(--color-accent-gold)' }} />}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
};
