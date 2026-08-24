import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, Star, Plus, Edit2, Trash2, CheckCircle2, XCircle, 
  Search, Eye, Image as ImageIcon, Video as VideoIcon, Upload, X, ShieldCheck 
} from 'lucide-react';
import { reviewsService } from '../../services/api';
import { useShop } from '../../context/ShopContext';

export const AdminReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [metrics, setMetrics] = useState({
    totalReviews: 0,
    publishedReviews: 0,
    draftReviews: 0,
    featuredReviews: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [formData, setFormData] = useState({
    customerName: '',
    customerImage: '',
    location: '',
    rating: 5,
    reviewText: '',
    verifiedBuyer: true,
    reviewDate: '',
    status: 'published',
    featured: true,
    displayOnHomepage: true,
    customerPhoto: '',
    customerVideo: ''
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [videoPreview, setVideoPreview] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { showToast } = useShop();

  const getAdminToken = () => localStorage.getItem('vanya_admin_token') || '';

  const loadReviews = async () => {
    setIsLoading(true);
    const token = getAdminToken();
    const data = await reviewsService.getAllReviewsAdmin(token);
    setReviews(data.reviews || []);
    if (data.metrics) setMetrics(data.metrics);
    setIsLoading(false);
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const openAddModal = () => {
    setEditingReview(null);
    setFormData({
      customerName: '',
      customerImage: '',
      location: '',
      rating: 5,
      reviewText: '',
      verifiedBuyer: true,
      reviewDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'published',
      featured: true,
      displayOnHomepage: true,
      customerPhoto: '',
      customerVideo: ''
    });
    setPhotoFile(null);
    setVideoFile(null);
    setAvatarFile(null);
    setPhotoPreview('');
    setVideoPreview('');
    setAvatarPreview('');
    setIsModalOpen(true);
  };

  const openEditModal = (rev) => {
    setEditingReview(rev);
    setFormData({
      customerName: rev.customerName || '',
      customerImage: rev.customerImage || '',
      location: rev.location || '',
      rating: rev.rating || 5,
      reviewText: rev.reviewText || '',
      verifiedBuyer: rev.verifiedBuyer !== undefined ? rev.verifiedBuyer : true,
      reviewDate: rev.reviewDate || '',
      status: rev.status || 'published',
      featured: rev.featured !== undefined ? rev.featured : true,
      displayOnHomepage: rev.displayOnHomepage !== undefined ? rev.displayOnHomepage : true,
      customerPhoto: rev.customerPhoto || '',
      customerVideo: rev.customerVideo || ''
    });
    setPhotoFile(null);
    setVideoFile(null);
    setAvatarFile(null);
    setPhotoPreview(rev.customerPhoto || '');
    setVideoPreview(rev.customerVideo || '');
    setAvatarPreview(rev.customerImage || '');
    setIsModalOpen(true);
  };

  const handlePhotoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleVideoSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
    }
  };

  const handleAvatarSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const notifyUpdate = () => {
    try {
      const bc = new BroadcastChannel('vanya_cms_channel');
      bc.postMessage({ type: 'REVIEWS_UPDATED', timestamp: Date.now() });
      bc.close();
    } catch (e) {}
    localStorage.setItem('vanya_cms_last_updated', Date.now().toString());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.customerName.trim() || !formData.reviewText.trim()) {
      showToast("Please fill in customer name and review text.", "error");
      return;
    }

    setIsSubmitting(true);
    const token = getAdminToken();
    const dataToSend = new FormData();
    dataToSend.append('customerName', formData.customerName);
    dataToSend.append('customerImage', formData.customerImage || '');
    dataToSend.append('location', formData.location || '');
    dataToSend.append('rating', formData.rating);
    dataToSend.append('reviewText', formData.reviewText);
    dataToSend.append('verifiedBuyer', formData.verifiedBuyer);
    dataToSend.append('reviewDate', formData.reviewDate);
    dataToSend.append('status', formData.status);
    dataToSend.append('featured', formData.featured);
    dataToSend.append('displayOnHomepage', formData.displayOnHomepage);
    dataToSend.append('customerPhoto', formData.customerPhoto || '');
    dataToSend.append('customerVideo', formData.customerVideo || '');

    if (photoFile) dataToSend.append('customerPhotoFile', photoFile);
    if (videoFile) dataToSend.append('customerVideoFile', videoFile);
    if (avatarFile) dataToSend.append('customerImageFile', avatarFile);

    let res;
    if (editingReview) {
      res = await reviewsService.updateReviewAdmin(editingReview.id, dataToSend, token);
    } else {
      res = await reviewsService.createReviewAdmin(dataToSend, token);
    }

    setIsSubmitting(false);

    if (res.error) {
      showToast(res.error, "error");
    } else {
      showToast(editingReview ? "Review updated successfully!" : "Review added successfully!", "success");
      setIsModalOpen(false);
      loadReviews();
      notifyUpdate();
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'published' ? 'draft' : 'published';
    const token = getAdminToken();
    const res = await reviewsService.toggleReviewStatus(id, nextStatus, token);
    if (res.error) {
      showToast(res.error, "error");
    } else {
      showToast(`Review status changed to ${nextStatus}`, "success");
      loadReviews();
    }
  };

  const handleToggleFeatured = async (id, currentFeatured) => {
    const token = getAdminToken();
    const res = await reviewsService.toggleReviewFeatured(id, !currentFeatured, token);
    if (res.error) {
      showToast(res.error, "error");
    } else {
      showToast(`Review featured state updated`, "success");
      loadReviews();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this review?")) return;
    const token = getAdminToken();
    const res = await reviewsService.deleteReviewAdmin(id, token);
    if (res.error) {
      showToast(res.error, "error");
    } else {
      showToast("Review deleted successfully!", "success");
      loadReviews();
    }
  };

  const filteredReviews = reviews.filter(r => {
    if (statusFilter === 'published' && r.status !== 'published') return false;
    if (statusFilter === 'draft' && r.status !== 'draft') return false;
    if (statusFilter === 'featured' && !r.featured) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = r.customerName?.toLowerCase().includes(q);
      const matchLoc = r.location?.toLowerCase().includes(q);
      const matchText = r.reviewText?.toLowerCase().includes(q);
      return matchName || matchLoc || matchText;
    }

    return true;
  });

  return (
    <div style={{ padding: '1.5rem', maxWidth: '1400px', margin: '0 auto' }}>
      
      {/* Top Page Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--color-brand-primary)' }}>
            Customer Reviews Management
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Control testimonials, photos, videos, and featured customer reviews on the website.
          </p>
        </div>
        <button 
          onClick={openAddModal} 
          className="btn btn-gold"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}
        >
          <Plus size={18} /> ADD NEW REVIEW
        </button>
      </div>

      {/* Metrics Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        <div style={{ backgroundColor: '#FFF', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Total Reviews</div>
          <div style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--color-brand-primary)', marginTop: '0.4rem' }}>{metrics.totalReviews}</div>
        </div>
        <div style={{ backgroundColor: '#FFF', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ color: '#2E7D32', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Published Reviews</div>
          <div style={{ fontSize: '2.2rem', fontWeight: 700, color: '#2E7D32', marginTop: '0.4rem' }}>{metrics.publishedReviews}</div>
        </div>
        <div style={{ backgroundColor: '#FFF', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ color: '#E65100', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Draft / Hidden</div>
          <div style={{ fontSize: '2.2rem', fontWeight: 700, color: '#E65100', marginTop: '0.4rem' }}>{metrics.draftReviews}</div>
        </div>
        <div style={{ backgroundColor: '#FFF', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ color: 'var(--color-accent-gold)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Featured on Home</div>
          <div style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--color-accent-gold)', marginTop: '0.4rem' }}>{metrics.featuredReviews}</div>
        </div>
      </div>

      {/* Toolbar: Filters & Search */}
      <div style={{
        backgroundColor: '#FFF',
        padding: '1rem 1.25rem',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        marginBottom: '1.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem'
      }}>
        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {['all', 'published', 'draft', 'featured'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              style={{
                padding: '0.4rem 1rem',
                borderRadius: '20px',
                border: statusFilter === st ? '1px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                backgroundColor: statusFilter === st ? 'var(--color-brand-primary)' : '#FFF',
                color: statusFilter === st ? '#FFF' : 'var(--color-text-main)',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            type="text"
            placeholder="Search reviews..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem 0.5rem 0.5rem 2.2rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              fontSize: '0.85rem',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Reviews Data Table */}
      <div style={{
        backgroundColor: '#FFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden'
      }}>
        {isLoading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            Loading reviews...
          </div>
        ) : filteredReviews.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            No customer reviews found. Click "+ Add New Review" to create one.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#FAF8F5', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.75rem' }}>
                  <th style={{ padding: '0.85rem 1rem' }}>Customer</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Rating</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Review Text</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Media</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Featured</th>
                  <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReviews.map(rev => (
                  <tr key={rev.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    {/* Customer */}
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img 
                          src={rev.customerImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100'} 
                          alt={rev.customerName}
                          style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--color-text-main)' }}>{rev.customerName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                            {rev.location ? `${rev.location} • ` : ''}{rev.reviewDate || 'Recent'}
                          </div>
                          {rev.verifiedBuyer && (
                            <span style={{ fontSize: '0.7rem', color: '#2E7D32', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                              <ShieldCheck size={12} /> Verified
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Rating */}
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: 'var(--color-accent-gold)' }}>
                        {[...Array(5)].map((_, idx) => (
                          <Star key={idx} size={14} fill={idx < rev.rating ? "currentColor" : "none"} color="currentColor" />
                        ))}
                      </div>
                    </td>

                    {/* Review Text */}
                    <td style={{ padding: '1rem', maxWidth: '300px' }}>
                      <div style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: '1.4',
                        color: 'var(--color-text-main)'
                      }}>
                        "{rev.reviewText}"
                      </div>
                    </td>

                    {/* Media Attachments */}
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {rev.customerPhoto ? (
                          <a href={rev.customerPhoto} target="_blank" rel="noreferrer" title="View Customer Photo">
                            <img src={rev.customerPhoto} alt="Photo" style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover', border: '1px solid var(--color-border)' }} />
                          </a>
                        ) : (
                          <span style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>No photo</span>
                        )}
                        {rev.customerVideo && (
                          <a href={rev.customerVideo} target="_blank" rel="noreferrer" title="Play Video" style={{ padding: '0.4rem', backgroundColor: 'rgba(107, 29, 47, 0.1)', color: 'var(--color-brand-primary)', borderRadius: '4px', display: 'inline-flex' }}>
                            <VideoIcon size={16} />
                          </a>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td style={{ padding: '1rem' }}>
                      <button
                        onClick={() => handleToggleStatus(rev.id, rev.status)}
                        style={{
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          padding: 0
                        }}
                        title="Click to toggle Status"
                      >
                        <span style={{
                          padding: '0.25rem 0.65rem',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          backgroundColor: rev.status === 'published' ? 'rgba(46, 125, 50, 0.12)' : 'rgba(158, 158, 158, 0.18)',
                          color: rev.status === 'published' ? '#2E7D32' : '#616161',
                          textTransform: 'uppercase'
                        }}>
                          {rev.status}
                        </span>
                      </button>
                    </td>

                    {/* Featured */}
                    <td style={{ padding: '1rem' }}>
                      <button
                        onClick={() => handleToggleFeatured(rev.id, rev.featured)}
                        style={{
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          color: rev.featured ? 'var(--color-accent-gold)' : '#CCCCCC'
                        }}
                        title="Click to toggle Homepage Featured"
                      >
                        <Star size={20} fill={rev.featured ? "currentColor" : "none"} />
                      </button>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button
                          onClick={() => openEditModal(rev)}
                          style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--color-brand-primary)', padding: '0.3rem' }}
                          title="Edit Review"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(rev.id)}
                          style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#D32F2F', padding: '0.3rem' }}
                          title="Delete Review"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Review Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 10000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem'
        }}>
          <div style={{
            backgroundColor: '#FFF',
            borderRadius: 'var(--radius-md)',
            width: '100%',
            maxWidth: '650px',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: 'var(--shadow-lg)'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--color-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#FAF8F5'
            }}>
              <h2 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--color-brand-primary)' }}>
                {editingReview ? 'Edit Customer Review' : 'Add New Customer Review'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>Customer Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ananya Sharma"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid var(--color-border)', borderRadius: '4px', fontSize: '0.9rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>City / Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Delhi"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid var(--color-border)', borderRadius: '4px', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>Rating (1 - 5 Stars)</label>
                  <select
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid var(--color-border)', borderRadius: '4px', fontSize: '0.9rem' }}
                  >
                    <option value={5}>⭐⭐⭐⭐⭐ (5 Stars)</option>
                    <option value={4}>⭐⭐⭐⭐ (4 Stars)</option>
                    <option value={3}>⭐⭐⭐ (3 Stars)</option>
                    <option value={2}>⭐⭐ (2 Stars)</option>
                    <option value={1}>⭐ (1 Star)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>Review Date</label>
                  <input
                    type="text"
                    placeholder="e.g. 12 Aug 2026"
                    value={formData.reviewDate}
                    onChange={(e) => setFormData({ ...formData, reviewDate: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', border: '1px solid var(--color-border)', borderRadius: '4px', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>Review Text *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Enter detailed testimonial or review text..."
                  value={formData.reviewText}
                  onChange={(e) => setFormData({ ...formData, reviewText: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem', border: '1px solid var(--color-border)', borderRadius: '4px', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>

              {/* Toggles Row */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', backgroundColor: '#FAF8F5', padding: '0.85rem', borderRadius: '4px', border: '1px solid var(--color-border)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={formData.verifiedBuyer}
                    onChange={(e) => setFormData({ ...formData, verifiedBuyer: e.target.checked })}
                  />
                  Verified Buyer Badge
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  />
                  Featured on Homepage
                </label>
              </div>

              {/* Status Radio */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>Publication Status</label>
                <div style={{ display: 'flex', gap: '1.5rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                    <input
                      type="radio"
                      name="status"
                      value="published"
                      checked={formData.status === 'published'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    />
                    Published (Live)
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                    <input
                      type="radio"
                      name="status"
                      value="draft"
                      checked={formData.status === 'draft'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    />
                    Draft (Hidden)
                  </label>
                </div>
              </div>

              {/* Media Attachments Section */}
              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-brand-primary)', marginBottom: '1rem' }}>
                  Review Media Attachments
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {/* Photo Upload */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>Customer Photo (JPG, PNG, WEBP)</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      style={{ fontSize: '0.8rem' }}
                    />
                    {photoPreview && (
                      <div style={{ marginTop: '0.5rem', position: 'relative', width: '80px', height: '80px' }}>
                        <img src={photoPreview} alt="Preview" style={{ width: '100%', height: '100%', borderRadius: '4px', objectFit: 'cover' }} />
                        <button type="button" onClick={() => { setPhotoFile(null); setPhotoPreview(''); setFormData({ ...formData, customerPhoto: '' }); }} style={{ position: 'absolute', top: -5, right: -5, background: '#FF0000', color: '#FFF', border: 'none', borderRadius: '50%', width: '18px', height: '18px', cursor: 'pointer', fontSize: '10px' }}>✕</button>
                      </div>
                    )}
                  </div>

                  {/* Video Upload */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.4rem' }}>Customer Video (MP4, WEBM, MOV)</label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideoSelect}
                      style={{ fontSize: '0.8rem' }}
                    />
                    {videoPreview && (
                      <div style={{ marginTop: '0.5rem', position: 'relative', width: '120px' }}>
                        <video src={videoPreview} controls style={{ width: '100%', borderRadius: '4px' }} />
                        <button type="button" onClick={() => { setVideoFile(null); setVideoPreview(''); setFormData({ ...formData, customerVideo: '' }); }} style={{ position: 'absolute', top: -5, right: -5, background: '#FF0000', color: '#FFF', border: 'none', borderRadius: '50%', width: '18px', height: '18px', cursor: 'pointer', fontSize: '10px' }}>✕</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid var(--color-border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn"
                  style={{ backgroundColor: '#EEE', color: '#333' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-gold"
                >
                  {isSubmitting ? 'Saving...' : editingReview ? 'Update Review' : 'Publish Review'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
