import React, { useState, useEffect } from 'react';
import { Layers, Plus, Edit3, Trash2, X, Upload, ShoppingBag, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [categoryProductsData, setCategoryProductsData] = useState(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleteWarning, setDeleteWarning] = useState(null);
  const [reassignTargetId, setReassignTargetId] = useState('');

  const [form, setForm] = useState({
    name: '',
    slug: '',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop',
    description: '',
    displayOrder: 1,
    isActive: true
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('vanya_admin_token');
      const res = await fetch('/api/admin/categories?includeInactive=true', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setCategories(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Open Add Category Modal
  const handleOpenAdd = () => {
    setEditingCategory(null);
    setForm({
      name: '',
      slug: '',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop',
      description: '',
      displayOrder: categories.length + 1,
      isActive: true
    });
    setIsEditModalOpen(true);
  };

  // Open Edit Category Modal
  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      image: cat.image,
      description: cat.description || '',
      displayOrder: cat.display_order || 1,
      isActive: Boolean(cat.is_active)
    });
    setIsEditModalOpen(true);
  };

  const notifyUpdate = () => {
    try {
      const bc = new BroadcastChannel('vanya_cms_channel');
      bc.postMessage({ type: 'CATEGORIES_UPDATED', timestamp: Date.now() });
      bc.close();
    } catch (e) {}
    localStorage.setItem('vanya_cms_last_updated', Date.now().toString());
  };

  // Save Category (Create or Edit)
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('vanya_admin_token');
    const url = editingCategory ? `/api/admin/categories/${editingCategory.id}` : '/api/admin/categories';
    const method = editingCategory ? 'PUT' : 'POST';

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
        setIsEditModalOpen(false);
        fetchCategories();
        notifyUpdate();
      } else {
        alert(data.error || "Failed to save category");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Toggle Category Active Status
  const handleToggleStatus = async (cat) => {
    const token = localStorage.getItem('vanya_admin_token');
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !cat.is_active })
      });
      if (res.ok) {
        fetchCategories();
        notifyUpdate();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Open Manage Products Modal for Category
  const handleOpenManageProducts = async (cat) => {
    const token = localStorage.getItem('vanya_admin_token');
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}/products`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setCategoryProductsData(data);
        setIsManageModalOpen(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Reassign Product to/from Category
  const handleReassignProduct = async (productId, action) => {
    if (!categoryProductsData) return;
    const token = localStorage.getItem('vanya_admin_token');
    const catId = categoryProductsData.category.id;

    try {
      const res = await fetch(`/api/admin/categories/${catId}/reassign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId, action })
      });

      if (res.ok) {
        handleOpenManageProducts(categoryProductsData.category);
        fetchCategories();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete Category Safeguard Workflow
  const handleStartDelete = async (cat) => {
    const token = localStorage.getItem('vanya_admin_token');
    setDeletingCategory(cat);
    setDeleteWarning(null);

    // Initial delete try
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();

      if (res.ok) {
        fetchCategories();
      } else if (data.hasProducts) {
        setDeleteWarning(data);
        const otherCats = categories.filter(c => c.id !== cat.id);
        if (otherCats.length > 0) setReassignTargetId(otherCats[0].id);
        setIsDeleteModalOpen(true);
      } else {
        alert(data.error || "Could not delete category");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmDeleteWithReassign = async (forceUnassign = false) => {
    if (!deletingCategory) return;
    const token = localStorage.getItem('vanya_admin_token');

    let url = `/api/admin/categories/${deletingCategory.id}`;
    if (forceUnassign) {
      url += '?force=true';
    } else if (reassignTargetId) {
      url += `?reassignTo=${encodeURIComponent(reassignTargetId)}`;
    }

    try {
      const res = await fetch(url, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setIsDeleteModalOpen(false);
        setDeletingCategory(null);
        fetchCategories();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Upload image handler
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const token = localStorage.getItem('vanya_admin_token');
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        setForm(prev => ({ ...prev, image: data.imageUrl }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div>
          <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600 }}>Category Management</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Full Category CRUD, product assignment safeguards, image editing, and status toggles.</p>
        </div>

        <button onClick={handleOpenAdd} className="btn btn-primary">
          <Plus size={18} /> ADD NEW CATEGORY
        </button>
      </div>

      {/* Categories Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.5rem'
      }}>
        {categories.map(cat => (
          <div key={cat.id} style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: 'var(--shadow-sm)'
          }}>
            {/* Thumbnail */}
            <div style={{ position: 'relative', height: '180px', backgroundColor: '#FAF8F5' }}>
              <img src={cat.image} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              
              <button 
                onClick={() => handleToggleStatus(cat)}
                className="badge badge-sale"
                style={{
                  position: 'absolute',
                  top: '0.75rem',
                  right: '0.75rem',
                  backgroundColor: cat.is_active ? '#2E7D32' : '#757575',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                {cat.is_active ? 'ACTIVE' : 'INACTIVE'}
              </button>
            </div>

            {/* Info Body */}
            <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
              <div>
                <h3 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 600 }}>{cat.name}</h3>
                <p style={{ fontSize: '0.825rem', color: 'var(--color-text-muted)', marginTop: '0.25rem', lineHeight: '1.4' }}>{cat.description || 'No description provided.'}</p>
                
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Slug: <strong>/{cat.slug}</strong></span>
                  <span>Display Order: <strong>#{cat.display_order}</strong></span>
                </div>
              </div>

              {/* Action Buttons Toolbar */}
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem',
                borderTop: '1px solid var(--color-border)',
                paddingTop: '0.85rem'
              }}>
                <button 
                  onClick={() => handleOpenEdit(cat)}
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1, fontSize: '0.75rem', padding: '0.4rem 0.6rem' }}
                >
                  <Edit3 size={13} /> Edit
                </button>

                <button 
                  onClick={() => handleOpenManageProducts(cat)}
                  className="btn btn-outline-gold btn-sm"
                  style={{ flex: 1.2, fontSize: '0.75rem', padding: '0.4rem 0.6rem' }}
                >
                  <ShoppingBag size={13} /> Products
                </button>

                <button 
                  onClick={() => handleStartDelete(cat)}
                  className="btn btn-icon btn-sm"
                  style={{ color: '#D32F2F' }}
                  title="Delete Category"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 1. EDIT / ADD CATEGORY MODAL */}
      {isEditModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsEditModalOpen(false)} style={{ zIndex: 1200 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '520px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', padding: '2rem', position: 'relative' }}>
            <button onClick={() => setIsEditModalOpen(false)} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={20} />
            </button>

            <h3 className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 600, marginBottom: '1.25rem' }}>
              {editingCategory ? 'Edit Category Specification' : 'Create New Category'}
            </h3>

            <form onSubmit={handleSaveCategory} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="input-group">
                <label className="input-label">Category Name *</label>
                <input 
                  type="text" required className="input-field" 
                  value={form.name} 
                  onChange={(e) => {
                    const nameVal = e.target.value;
                    const autoSlug = nameVal.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
                    setForm({ ...form, name: nameVal, slug: editingCategory ? form.slug : autoSlug });
                  }} 
                />
              </div>

              <div className="input-group">
                <label className="input-label">URL Slug *</label>
                <input type="text" required className="input-field" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
              </div>

              <div className="input-group">
                <label className="input-label">Category Image (URL or Upload)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input type="text" className="input-field" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} style={{ flex: 1 }} />
                  <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    <Upload size={14} /> Upload
                    <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                  </label>
                </div>
                {form.image && (
                  <img src={form.image} alt="" style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '4px', marginTop: '0.4rem' }} />
                )}
              </div>

              <div className="input-group">
                <label className="input-label">Category Description</label>
                <textarea rows={2} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'center' }}>
                <div className="input-group">
                  <label className="input-label">Display Order</label>
                  <input type="number" className="input-field" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} />
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', marginTop: '1.25rem', fontSize: '0.85rem' }}>
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} accentColor="var(--color-brand-primary)" />
                  <span>Is Active</span>
                </label>
              </div>

              <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '0.5rem' }}>
                SAVE CATEGORY SPECIFICATION
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. MANAGE CATEGORY PRODUCTS MODAL */}
      {isManageModalOpen && categoryProductsData && (
        <div className="modal-backdrop" onClick={() => setIsManageModalOpen(false)} style={{ zIndex: 1200 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '700px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', padding: '2rem', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
            <button onClick={() => setIsManageModalOpen(false)} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={20} />
            </button>

            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-accent-gold)', textTransform: 'uppercase' }}>CATEGORY PRODUCTS MANAGER</span>
            <h3 className="font-serif" style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--color-brand-primary)' }}>
              {categoryProductsData.category.name} ({categoryProductsData.assignedProducts.length} Products)
            </h3>

            {/* Currently Assigned Products */}
            <div style={{ marginTop: '1.5rem' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                Products Assigned to {categoryProductsData.category.name}:
              </h4>

              {categoryProductsData.assignedProducts.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '250px', overflowY: 'auto' }}>
                  {categoryProductsData.assignedProducts.map(p => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0.85rem', backgroundColor: 'var(--color-bg-primary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', fontSize: '0.85rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img src={p.images[0]} alt="" style={{ width: '36px', height: '48px', objectFit: 'cover', borderRadius: '4px' }} />
                        <div>
                          <strong>{p.name}</strong>
                          <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-brand-primary)' }}>{formatCurrency(p.price)}</span>
                        </div>
                      </div>
                      <button onClick={() => handleReassignProduct(p.id, 'remove')} className="btn btn-ghost btn-sm" style={{ color: '#D32F2F', fontSize: '0.75rem' }}>
                        Remove From Category
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontStyle: 'italic', padding: '1rem 0' }}>
                  No products currently assigned to this category.
                </div>
              )}
            </div>

            {/* Add Other Products */}
            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--color-border)', paddingTop: '1.25rem' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                Add Other Products to {categoryProductsData.category.name}:
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
                {categoryProductsData.otherProducts.slice(0, 8).map(p => (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0.85rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img src={p.images[0]} alt="" style={{ width: '30px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                      <div>
                        <strong>{p.name}</strong>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Current: {p.categoryName}</span>
                      </div>
                    </div>
                    <button onClick={() => handleReassignProduct(p.id, 'add')} className="btn btn-outline-gold btn-sm" style={{ fontSize: '0.75rem' }}>
                      + Move to {categoryProductsData.category.name}
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 3. DELETE CATEGORY SAFEGUARD MODAL */}
      {isDeleteModalOpen && deleteWarning && deletingCategory && (
        <div className="modal-backdrop" onClick={() => setIsDeleteModalOpen(false)} style={{ zIndex: 1250 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '480px', backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', padding: '2rem', position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#D32F2F', marginBottom: '1rem' }}>
              <AlertTriangle size={26} />
              <h3 className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 600 }}>Category Deletion Warning</h3>
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-main)', lineHeight: '1.5' }}>
              Category <strong>"{deletingCategory.name}"</strong> currently contains <strong>{deleteWarning.productCount} product(s)</strong>.
            </p>
            <p style={{ fontSize: '0.825rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
              To prevent broken customer links and unassigned records, please choose a target category to reassign these products before deleting:
            </p>

            <div style={{ margin: '1.25rem 0' }}>
              <label className="input-label" style={{ marginBottom: '0.35rem', display: 'block' }}>Reassign Products To:</label>
              <select 
                value={reassignTargetId}
                onChange={(e) => setReassignTargetId(e.target.value)}
                className="input-field"
              >
                {categories.filter(c => c.id !== deletingCategory.id).map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button 
                onClick={() => handleConfirmDeleteWithReassign(false)}
                className="btn btn-primary btn-block"
              >
                REASSIGN PRODUCTS & DELETE CATEGORY
              </button>

              <button 
                onClick={() => handleConfirmDeleteWithReassign(true)}
                className="btn btn-secondary btn-block"
                style={{ fontSize: '0.75rem', color: '#D32F2F' }}
              >
                Force Delete (Set Products to Uncategorized)
              </button>

              <button 
                onClick={() => setIsDeleteModalOpen(false)}
                className="btn btn-ghost btn-block"
                style={{ fontSize: '0.8rem' }}
              >
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
