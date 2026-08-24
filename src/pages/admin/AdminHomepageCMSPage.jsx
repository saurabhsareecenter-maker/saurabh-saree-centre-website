import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Plus, Check, Edit3, Trash2, X, Upload, ExternalLink, ArrowRight, RefreshCw, AlertCircle, Eye, EyeOff } from 'lucide-react';

export const AdminHomepageCMSPage = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  // Modals & States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState(null);

  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    buttonText: '',
    buttonUrl: '',
    imageUrl: '',
    bannerType: 'hero',
    displayOrder: 1,
    isActive: true
  });

  const fetchBanners = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('vanya_admin_token');
      const res = await fetch('/api/admin/homepage', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      let data;
      try {
        data = await res.json();
      } catch (jsonErr) {
        data = { error: `Server response parsing error (${res.status} ${res.statusText})` };
      }
      if (res.ok && Array.isArray(data)) {
        setBanners(data);
      } else {
        setError(data?.error || 'Unable to load homepage CMS content.');
      }
    } catch (e) {
      console.error(e);
      setError(e.message || 'Unable to load homepage content. Please check server connectivity.');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners(true);
  }, []);

  const handleOpenAdd = () => {
    setEditingBanner(null);
    setModalError(null);
    setForm({
      title: '',
      subtitle: '',
      buttonText: '',
      buttonUrl: '',
      imageUrl: '',
      bannerType: 'hero',
      displayOrder: (banners || []).length + 1,
      isActive: true
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b) => {
    if (!b) return;
    setEditingBanner(b);
    setModalError(null);
    setForm({
      title: b.title || '',
      subtitle: b.subtitle || '',
      buttonText: b.button_text || '',
      buttonUrl: b.button_url || '',
      imageUrl: b.image_url || '',
      bannerType: b.banner_type || 'hero',
      displayOrder: b.display_order || 1,
      isActive: Boolean(b.is_active)
    });
    setIsModalOpen(true);
  };

  const notifyStorefront = () => {
    try {
      const channel = new BroadcastChannel('vanya_cms_channel');
      channel.postMessage({ type: 'CMS_UPDATED', timestamp: Date.now() });
      channel.close();
    } catch (e) {}
    localStorage.setItem('vanya_cms_last_updated', Date.now().toString());
  };

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    setModalError(null);

    if (!form.imageUrl || !form.imageUrl.trim()) {
      setModalError("Banner image is required. Please upload an image or provide a valid image URL.");
      return;
    }

    setIsSaving(true);
    const token = localStorage.getItem('vanya_admin_token');
    const url = editingBanner ? `/api/admin/homepage/${editingBanner.id}` : '/api/admin/homepage';
    const method = editingBanner ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      if (res.ok) {
        setIsModalOpen(false);
        notifyStorefront();
        await fetchBanners(false);
      } else {
        setModalError(data.error || 'Failed to save banner changes.');
      }
    } catch (e) {
      console.error(e);
      setModalError('Server communication error while saving banner.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (b) => {
    const token = localStorage.getItem('vanya_admin_token');
    try {
      const res = await fetch(`/api/admin/homepage/${b.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...b, isActive: !b.is_active })
      });
      if (res.ok) {
        notifyStorefront();
        await fetchBanners(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteBanner = async (id) => {
    if (!window.confirm("Are you sure you want to delete this CMS banner permanently?")) return;
    const token = localStorage.getItem('vanya_admin_token');
    try {
      const res = await fetch(`/api/admin/homepage/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        notifyStorefront();
        await fetchBanners(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Only image files (JPG, PNG, WEBP, GIF, AVIF) are allowed.');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      alert('File size exceeds 25 MB. Please upload a smaller image.');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const token = localStorage.getItem('vanya_admin_token');
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      
      const finalUrl = data.imageUrl || data.url;
      if (res.ok && finalUrl) {
        setForm(prev => ({ ...prev, imageUrl: finalUrl }));
      } else {
        alert(data.error || 'Failed to upload image.');
      }
    } catch (err) {
      console.error(err);
      alert('Upload failed due to a network error.');
    } finally {
      setIsUploading(false);
    }
  };

  const filteredBanners = banners.filter(b => {
    if (filter === 'hero') return !b.banner_type || b.banner_type.toLowerCase().includes('hero');
    if (filter === 'promo') return b.banner_type && b.banner_type.toLowerCase().includes('promo');
    if (filter === 'active') return Boolean(b.is_active);
    if (filter === 'inactive') return !b.is_active;
    return true;
  });

  return (
    <div className="container py-8" style={{ maxWidth: '1200px' }}>
      
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600, color: 'var(--color-brand-primary)' }}>
            Homepage CMS Banners
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
            Manage main Hero slider banners and Promotional banners for storefront homepage.
          </p>
        </div>

        <button onClick={handleOpenAdd} className="btn btn-gold">
          <Plus size={18} /> Add New Banner
        </button>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { key: 'all', label: `All Banners (${banners.length})` },
          { key: 'hero', label: `Hero Banners (${banners.filter(b => !b.banner_type || b.banner_type.toLowerCase().includes('hero')).length})` },
          { key: 'promo', label: `Promo Banners (${banners.filter(b => b.banner_type && b.banner_type.toLowerCase().includes('promo')).length})` },
          { key: 'active', label: `Active (${banners.filter(b => b.is_active).length})` },
          { key: 'inactive', label: `Inactive (${banners.filter(b => !b.is_active).length})` }
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              padding: '0.4rem 1rem',
              borderRadius: 'var(--radius-full)',
              border: filter === f.key ? '1px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
              backgroundColor: filter === f.key ? 'var(--color-brand-primary)' : '#FFFFFF',
              color: filter === f.key ? '#FFFFFF' : 'var(--color-text-main)',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>
          <RefreshCw size={24} className="spin" style={{ marginBottom: '0.5rem' }} />
          <div>Loading CMS banners...</div>
        </div>
      )}

      {error && (
        <div style={{ backgroundColor: 'rgba(211, 47, 47, 0.08)', border: '1px solid #D32F2F', color: '#D32F2F', borderRadius: 'var(--radius-sm)', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <AlertCircle size={20} />
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{error}</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredBanners.length === 0 && (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', padding: '3rem', textAlign: 'center' }}>
          <ImageIcon size={48} style={{ color: 'var(--color-text-light)', marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--color-text-main)' }}>No banners match the selected filter.</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.25rem', marginBottom: '1.25rem' }}>Create a new Hero or Promotional banner to display on the storefront.</p>
          <button onClick={handleOpenAdd} className="btn btn-primary btn-sm">
            <Plus size={16} /> Create Banner
          </button>
        </div>
      )}

      {/* Banners List */}
      {!loading && !error && filteredBanners.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {filteredBanners.map(b => (
            <div key={b.id || Math.random()} className="admin-banner-card" style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-md)',
              border: b.is_active ? '1px solid var(--color-border)' : '1px dashed #BDBDBD',
              opacity: b.is_active ? 1 : 0.8,
              padding: '1.5rem',
              display: 'grid',
              gridTemplateColumns: '260px 1fr',
              gap: '1.5rem',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <div style={{ position: 'relative', backgroundColor: '#FAF8F5', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                {b.image_url ? (
                  <img src={b.image_url} alt="" style={{ width: '100%', height: '160px', objectFit: 'cover' }} />
                ) : (
                  <div style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-light)' }}>
                    No Image
                  </div>
                )}
                <span className="badge badge-sale" style={{ position: 'absolute', top: '0.5rem', left: '0.5rem', backgroundColor: (!b.banner_type || b.banner_type.toLowerCase().includes('hero')) ? 'var(--color-brand-primary)' : 'var(--color-accent-gold)' }}>
                  {((!b.banner_type || b.banner_type.toLowerCase().includes('hero')) ? 'HERO' : 'PROMO')} BANNER
                </span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: b.is_active ? '#2E7D32' : '#757575', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      {b.is_active ? <><Eye size={13} /> LIVE ON STOREFRONT</> : <><EyeOff size={13} /> INACTIVE (HIDDEN)</>}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', backgroundColor: '#FAF8F5', padding: '0.2rem 0.6rem', borderRadius: '4px', border: '1px solid var(--color-border)' }}>Display Order: #{b.display_order || 1}</span>
                  </div>

                  <h3 className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '0.35rem' }}>
                    {b.title || <span style={{ color: 'var(--color-text-muted)', fontStyle: 'italic', fontSize: '1.1rem' }}>(Image-Only Banner)</span>}
                  </h3>
                  {b.subtitle && (
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: '1.4' }}>{b.subtitle}</p>
                  )}

                  {b.button_text ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-brand-primary)', fontWeight: 600, marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      CTA: "{b.button_text}" <ArrowRight size={13} /> Target URL: {b.button_url || '/shop'}
                    </div>
                  ) : b.button_url ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-brand-primary)', fontWeight: 600, marginTop: '0.5rem' }}>
                      Image Link Target: {b.button_url}
                    </div>
                  ) : null}
                </div>

                {/* Action Buttons Toolbar */}
                <div className="admin-action-toolbar" style={{ display: 'flex', gap: '0.75rem', borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem', marginTop: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <button onClick={() => handleOpenEdit(b)} className="btn btn-secondary btn-sm">
                    <Edit3 size={14} /> Edit Banner
                  </button>
                  <button onClick={() => handleToggleActive(b)} className="btn btn-ghost btn-sm" style={{ color: b.is_active ? '#757575' : '#2E7D32' }}>
                    {b.is_active ? <EyeOff size={14} /> : <Eye size={14} />} {b.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button onClick={() => handleDeleteBanner(b.id)} className="btn btn-ghost btn-sm" style={{ color: '#D32F2F' }}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* EDIT / ADD HOMEPAGE BANNER MODAL */}
      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)} style={{ zIndex: 1200 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '560px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', padding: '2rem', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
            <button onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={20} />
            </button>

            <h3 className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 600, marginBottom: '1.25rem' }}>
              {editingBanner ? 'Edit Homepage Banner' : 'Create New Homepage Banner'}
            </h3>

            {modalError && (
              <div style={{ backgroundColor: 'rgba(211, 47, 47, 0.08)', border: '1px solid #D32F2F', color: '#D32F2F', borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem', fontSize: '0.85rem', marginBottom: '1rem' }}>
                {modalError}
              </div>
            )}

            <form onSubmit={handleSaveBanner} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              <div className="input-group">
                <label className="input-label">Banner Image * (Required)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input type="text" required className="input-field" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} style={{ flex: 1 }} placeholder="e.g. /uploads/img-123.jpg or Image URL" />
                  <label className={`btn btn-secondary btn-sm ${isUploading ? 'disabled' : ''}`} style={{ cursor: isUploading ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap' }}>
                    {isUploading ? <RefreshCw size={14} className="spin" /> : <Upload size={14} />} {isUploading ? 'Uploading...' : 'Upload File'}
                    <input type="file" accept="image/*" disabled={isUploading} onChange={handleImageUpload} style={{ display: 'none' }} />
                  </label>
                </div>
                {form.imageUrl && (
                  <div style={{ position: 'relative', marginTop: '0.5rem' }}>
                    <img src={form.imageUrl} alt="Banner Preview" style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--color-border)' }} />
                    <span style={{ position: 'absolute', bottom: '0.4rem', right: '0.4rem', backgroundColor: 'rgba(0,0,0,0.65)', color: '#FFF', fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: '3px' }}>Preview</span>
                  </div>
                )}
              </div>

              <div className="input-group">
                <label className="input-label">Heading / Title (Optional)</label>
                <input type="text" className="input-field" placeholder="Leave empty for image-only banner" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>

              <div className="input-group">
                <label className="input-label">Subheading / Description (Optional)</label>
                <textarea rows={2} className="input-field" placeholder="Leave empty for image-only banner" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">CTA Button Text (Optional)</label>
                  <input type="text" className="input-field" placeholder="e.g. SHOP NOW" value={form.buttonText} onChange={(e) => setForm({ ...form, buttonText: e.target.value })} />
                </div>

                <div className="input-group">
                  <label className="input-label">CTA Destination URL (Optional)</label>
                  <input type="text" className="input-field" placeholder="e.g. /shop" value={form.buttonUrl} onChange={(e) => setForm({ ...form, buttonUrl: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', alignItems: 'center' }}>
                <div className="input-group">
                  <label className="input-label">Banner Type</label>
                  <select className="input-field" value={form.bannerType} onChange={(e) => setForm({ ...form, bannerType: e.target.value })}>
                    <option value="hero">Hero Main Banner</option>
                    <option value="promo">Promotional Banner</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Order</label>
                  <input type="number" className="input-field" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', marginTop: '1.25rem', fontSize: '0.85rem' }}>
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} accentColor="var(--color-brand-primary)" />
                  <span>Is Active</span>
                </label>
              </div>

              <button type="submit" disabled={isSaving || isUploading} className="btn btn-primary btn-block" style={{ marginTop: '0.5rem' }}>
                {isSaving ? 'SAVING BANNER...' : (editingBanner ? 'UPDATE BANNER' : 'SAVE & PUBLISH BANNER')}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
