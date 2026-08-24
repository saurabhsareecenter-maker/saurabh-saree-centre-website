import React, { createContext, useContext, useState, useEffect } from 'react';
import { promoService, settingsService } from '../services/api';

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  // Global Store Settings state synced with PostgreSQL
  const [storeSettings, setStoreSettings] = useState({
    storeName: 'Saurabh Saree Center',
    contactEmail: 'saurabhawasthi24@gmail.com',
    contactPhone: '+91 9044653880',
    whatsappPhone: '+91 9044653880',
    address: 'Saurabh Saree Center, India',
    freeShippingThreshold: 999,
    standardShippingFee: 99,
    expressShippingFee: 199,
    codEnabled: true,
    taxPercent: 5
  });

  useEffect(() => {
    const fetchLiveSettings = async () => {
      const live = await settingsService.getSettings();
      if (live) {
        setStoreSettings(prev => ({ ...prev, ...live }));
      }
    };
    fetchLiveSettings();
  }, []);

  // Cart State with LocalStorage Persistence
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('vanya_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Auth User State
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('vanya_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  // Wishlist State
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('vanya_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Sync Wishlist from PostgreSQL for logged in customer
  useEffect(() => {
    if (user) {
      const fetchWishlist = async () => {
        try {
          const res = await fetch('/api/customer/wishlist', {
            headers: { 'Authorization': `Bearer ${localStorage.getItem('vanya_customer_token')}` }
          });
          if (res.ok) {
            const data = await res.json();
            setWishlist(data);
          }
        } catch (e) {}
      };
      fetchWishlist();
    }
  }, [user]);

  // UI Drawers & Modals
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Coupon State
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Toast Notifications
  const [toasts, setToasts] = useState([]);

  // Save Cart to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('vanya_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  // Save Wishlist to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('vanya_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.error(e);
    }
  }, [wishlist]);

  // Toast Helper
  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3200);
  };

  // Cart Operations
  const addToCart = (product, size = null, color = null, quantity = 1) => {
    const defaultSize = size || (product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Free Size');
    const defaultColor = color || product.color;
    const cartItemId = `${product.id}-${defaultSize}-${defaultColor}`;

    setCart(prev => {
      const existing = prev.find(item => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map(item =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, {
        cartItemId,
        product,
        selectedSize: defaultSize,
        selectedColor: defaultColor,
        quantity
      }];
    });

    showToast(`Added "${product.name.slice(0, 24)}..." to your bag!`, 'success');
    setIsCartDrawerOpen(true);
  };

  const removeFromCart = (cartItemId) => {
    setCart(prev => prev.filter(item => item.cartItemId !== cartItemId));
    showToast("Item removed from bag", 'info');
  };

  const updateQuantity = (cartItemId, delta) => {
    setCart(prev => prev.map(item => {
      if (item.cartItemId === cartItemId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  // Wishlist Operations
  const toggleWishlist = async (product) => {
    const exists = wishlist.some(p => p.id === product.id);
    if (exists) {
      setWishlist(prev => prev.filter(p => p.id !== product.id));
      showToast("Removed from Wishlist", 'info');
      if (user) {
        try {
          await fetch(`/api/customer/wishlist/${product.id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('vanya_customer_token')}` }
          });
        } catch (e) {}
      }
    } else {
      setWishlist(prev => [...prev, product]);
      showToast("Added to Wishlist", 'success');
      if (user) {
        try {
          await fetch('/api/customer/wishlist', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('vanya_customer_token')}`
            },
            body: JSON.stringify({ productId: product.id })
          });
        } catch (e) {}
      }
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some(p => p.id === productId);
  };

  // Coupon Logic
  const handleApplyCoupon = async (code) => {
    const res = await promoService.validateCoupon(code);
    if (res.valid) {
      setAppliedCoupon(res);
      showToast(res.message, 'success');
      return { success: true, message: res.message };
    } else {
      showToast(res.message, 'error');
      return { success: false, message: res.message };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast("Coupon removed", 'info');
  };

  // Cart Calculations
  const cartSubtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const cartMrpTotal = cart.reduce((acc, item) => acc + (item.product.mrp * item.quantity), 0);
  const cartDiscount = cartMrpTotal - cartSubtotal;

  let couponDiscountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountPercent) {
      couponDiscountAmount = Math.round((cartSubtotal * appliedCoupon.discountPercent) / 100);
    } else if (appliedCoupon.fixedDiscount) {
      couponDiscountAmount = Math.min(appliedCoupon.fixedDiscount, cartSubtotal);
    }
  }

  // Free shipping threshold & fee dynamic calculation based on PostgreSQL storeSettings
  const freeLimit = Number(storeSettings.freeShippingThreshold) || 999;
  const standardFee = Number(storeSettings.standardShippingFee) || 99;
  const shippingFee = cartSubtotal >= freeLimit || cart.length === 0 ? 0 : standardFee;
  const cartTotal = Math.max(0, cartSubtotal - couponDiscountAmount + shippingFee);
  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Auth Operations
  const loginUser = (userData, token = null) => {
    setUser(userData);
    localStorage.setItem('vanya_user', JSON.stringify(userData));
    if (token) {
      localStorage.setItem('vanya_customer_token', token);
    }
    showToast(`Welcome back, ${userData.name}!`, 'success');
  };

  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem('vanya_user');
    localStorage.removeItem('vanya_customer_token');
    showToast("Logged out successfully", 'info');
  };

  return (
    <ShopContext.Provider value={{
      storeSettings,
      setStoreSettings,
      cart,
      wishlist,
      user,
      totalCartCount,
      cartSubtotal,
      cartMrpTotal,
      cartDiscount,
      couponDiscountAmount,
      shippingFee,
      cartTotal,
      appliedCoupon,
      isCartDrawerOpen,
      setIsCartDrawerOpen,
      isSearchOpen,
      setIsSearchOpen,
      quickViewProduct,
      setQuickViewProduct,
      toasts,
      showToast,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      toggleWishlist,
      isInWishlist,
      handleApplyCoupon,
      removeCoupon,
      loginUser,
      logoutUser
    }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);
