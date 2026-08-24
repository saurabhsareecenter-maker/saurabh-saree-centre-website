const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const getApiUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${cleanPath}` : cleanPath;
};

export const productService = {
  // Fetch all products with dynamic API query params
  async getProducts({ category, search, minPrice, maxPrice, size, color, fabric, occasion, sort } = {}) {
    try {
      const params = new URLSearchParams();
      if (category && category !== 'all') params.set('category', category);
      if (search) params.set('search', search);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (size) params.set('size', size);
      if (fabric) params.set('fabric', fabric);
      if (occasion) params.set('occasion', occasion);
      if (sort) params.set('sort', sort);

      const res = await fetch(getApiUrl(`/api/products?${params.toString()}`));
      if (!res.ok) throw new Error('API network error');
      return await res.json();
    } catch (e) {
      console.error("Backend fetch error, falling back:", e);
      return [];
    }
  },

  async getProductBySlug(slug) {
    try {
      const res = await fetch(getApiUrl(`/api/products/${slug}`));
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      console.error(e);
      return null;
    }
  },

  async getFeaturedProducts() {
    const list = await this.getProducts();
    return list.filter(p => p.isNew || p.isBestseller).slice(0, 8);
  },

  async getNewArrivals() {
    const list = await this.getProducts({ sort: 'newest' });
    return list.filter(p => p.isNew).slice(0, 4);
  },

  async getBestsellers() {
    const list = await this.getProducts({ sort: 'bestseller' });
    return list.filter(p => p.isBestseller).slice(0, 4);
  },

  async getRelatedProducts(category, currentId) {
    const list = await this.getProducts({ category });
    return list.filter(p => p.id !== currentId).slice(0, 4);
  },

  async getCategories() {
    try {
      const res = await fetch('/api/categories');
      if (!res.ok) throw new Error('Failed to fetch categories');
      return await res.json();
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  async getHomepageData() {
    try {
      const res = await fetch('/api/homepage');
      if (!res.ok) throw new Error('Failed to fetch homepage');
      return await res.json();
    } catch (e) {
      console.error(e);
      return null;
    }
  },

  async getHomepageCMS() {
    return await this.getHomepageData();
  },

  async searchAutocomplete(query) {
    if (!query || query.trim().length === 0) return [];
    return await this.getProducts({ search: query.trim() });
  },

  async getLatestYouTubeVideo() {
    try {
      const res = await fetch('/api/youtube/latest-video');
      if (!res.ok) return { success: false, fallback: true };
      return await res.json();
    } catch (e) {
      console.error(e);
      return { success: false, fallback: true };
    }
  },

  async getLatestYoutubeVideo() {
    return await this.getLatestYouTubeVideo();
  }
};

export const promoService = {
  async validateCoupon(code) {
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      return await res.json();
    } catch (e) {
      return { valid: false, message: 'Server connection error.' };
    }
  }
};

export const reviewsService = {
  async getPublicReviews({ featured, rating, media, sort, limit, offset } = {}) {
    try {
      const params = new URLSearchParams();
      if (featured !== undefined) params.set('featured', featured);
      if (rating) params.set('rating', rating);
      if (media) params.set('media', media);
      if (sort) params.set('sort', sort);
      if (limit) params.set('limit', limit);
      if (offset) params.set('offset', offset);

      const res = await fetch(`/api/reviews?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch reviews');
      return await res.json();
    } catch (e) {
      console.error('Error fetching public reviews:', e);
      return { reviews: [], totalCount: 0 };
    }
  },

  async getPublishedReviews() {
    try {
      const data = await this.getPublicReviews();
      return (data && Array.isArray(data.reviews)) ? data.reviews : [];
    } catch (e) {
      console.error('Error fetching published reviews:', e);
      return [];
    }
  },

  async getAllReviewsAdmin(token) {
    try {
      const res = await fetch('/api/admin/reviews', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch admin reviews');
      return await res.json();
    } catch (e) {
      console.error('Error fetching admin reviews:', e);
      return { reviews: [], metrics: { totalReviews: 0, publishedReviews: 0, draftReviews: 0, featuredReviews: 0 } };
    }
  },

  async createReviewAdmin(formData, token) {
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      return await res.json();
    } catch (e) {
      console.error('Error creating review:', e);
      return { error: 'Server error creating review' };
    }
  },

  async updateReviewAdmin(id, formData, token) {
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      return await res.json();
    } catch (e) {
      console.error('Error updating review:', e);
      return { error: 'Server error updating review' };
    }
  },

  async deleteReviewAdmin(id, token) {
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return await res.json();
    } catch (e) {
      console.error('Error deleting review:', e);
      return { error: 'Server error deleting review' };
    }
  },

  async toggleReviewStatus(id, status, token) {
    try {
      const res = await fetch(`/api/admin/reviews/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      return await res.json();
    } catch (e) {
      console.error('Error updating review status:', e);
      return { error: 'Server error updating status' };
    }
  },

  async toggleReviewFeatured(id, featured, token) {
    try {
      const res = await fetch(`/api/admin/reviews/${id}/featured`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ featured })
      });
      return await res.json();
    } catch (e) {
      console.error('Error updating review featured:', e);
      return { error: 'Server error updating featured' };
    }
  }
};

export const orderService = {
  async placeOrder(orderData) {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      const data = await res.json();
      if (!res.ok) {
        const err = new Error(data.message || data.error || 'Order creation failed');
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    } catch (e) {
      console.error(e);
      throw e;
    }
  },

  async getUserOrders() {
    // For demo purposes, stored locally or fetched from customer profile
    return JSON.parse(localStorage.getItem('vanya_orders') || '[]');
  }
};

export const settingsService = {
  async getSettings() {
    try {
      const res = await fetch('/api/settings/shipping');
      if (!res.ok) throw new Error('Failed to fetch settings');
      return await res.json();
    } catch (e) {
      console.error('Failed to fetch store settings:', e);
      return null;
    }
  }
};

export const customerAuthService = {
  async register(data) {
    const res = await fetch('/api/customer/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Registration failed');
    return result;
  },

  async login(data) {
    const res = await fetch('/api/customer/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Login failed');
    return result;
  },

  async getProfile() {
    const token = localStorage.getItem('vanya_customer_token');
    if (!token) return null;
    const res = await fetch('/api/customer/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) return null;
    return await res.json();
  },

  async updateProfile(data) {
    const token = localStorage.getItem('vanya_customer_token');
    const res = await fetch('/api/customer/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Failed to update profile');
    return result;
  }
};

export const addressService = {
  async getAddresses() {
    const token = localStorage.getItem('vanya_customer_token');
    if (!token) return [];
    const res = await fetch('/api/customer/addresses', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) return [];
    return await res.json();
  },

  async addAddress(addr) {
    const token = localStorage.getItem('vanya_customer_token');
    const res = await fetch('/api/customer/addresses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(addr)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Failed to add address');
    return result;
  },

  async deleteAddress(id) {
    const token = localStorage.getItem('vanya_customer_token');
    const res = await fetch(`/api/customer/addresses/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to delete address');
    return await res.json();
  },

  async setDefaultAddress(id) {
    const token = localStorage.getItem('vanya_customer_token');
    const res = await fetch(`/api/customer/addresses/${id}/default`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to set default address');
    return await res.json();
  }
};

export const customerOrderService = {
  async getOrders() {
    const token = localStorage.getItem('vanya_customer_token');
    if (!token) return [];
    const res = await fetch('/api/customer/orders', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) return [];
    return await res.json();
  }
};

export const wishlistService = {
  async getWishlist() {
    const token = localStorage.getItem('vanya_customer_token');
    if (!token) return [];
    const res = await fetch('/api/customer/wishlist', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) return [];
    return await res.json();
  },

  async addToWishlist(productId) {
    const token = localStorage.getItem('vanya_customer_token');
    if (!token) return false;
    const res = await fetch('/api/customer/wishlist', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ productId })
    });
    return res.ok;
  },

  async removeFromWishlist(productId) {
    const token = localStorage.getItem('vanya_customer_token');
    if (!token) return false;
    const res = await fetch(`/api/customer/wishlist/${productId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.ok;
  }
};

export const notificationService = {
  async requestStockNotification(data) {
    const res = await fetch('/api/notifications/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Failed to submit notification request');
    return result;
  }
};
