// Helper Utility Functions for VANYA E-Commerce

export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

export const calcDiscountPercent = (price, mrp) => {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
};

export const estimateDeliveryDate = (pincode = '110001') => {
  const isMetro = ['11', '40', '50', '60', '70'].some(prefix => pincode.startsWith(prefix));
  const daysToAdd = isMetro ? 3 : 5;
  const targetDate = new Date(Date.now() + daysToAdd * 24 * 60 * 60 * 1000);

  const options = { weekday: 'short', month: 'short', day: 'numeric' };
  return {
    dateString: targetDate.toLocaleDateString('en-IN', options),
    days: daysToAdd,
    isExpress: isMetro
  };
};

export const setPageTitle = (title, metaDescription = null) => {
  document.title = title ? `${title} — VANYA` : 'VANYA — Luxury Indian Women\'s Fashion';
  if (metaDescription) {
    let element = document.querySelector('meta[name="description"]');
    if (element) {
      element.setAttribute('content', metaDescription);
    }
  }
};

export const resolveImageUrl = (url) => {
  if (!url) return '';
  if (typeof url !== 'string') return url;
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (cleanPath.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
    return apiBase ? `${apiBase}${cleanPath}` : cleanPath;
  }
  return cleanPath;
};
