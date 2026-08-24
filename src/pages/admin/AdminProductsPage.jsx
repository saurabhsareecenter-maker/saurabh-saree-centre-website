import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Edit3, Trash2, Copy, Eye, Check, X, Upload, Sparkles, Filter 
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Form Fields
  const [form, setForm] = useState({
    name: '',
    price: 1999,
    mrp: 2999,
    category: '',
    categoryName: '',
    fabric: 'Pure Silk',
    color: 'Royal Gold',
    occasion: 'wedding',
    shortDescription: '',
    description: '',
    images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop'],
    sizes: ['Unstitched Blouse'],
    isNew: true,
    isBestseller: false,
    status: 'active'
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('vanya_admin_token');
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/admin/products', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/categories?includeInactive=true', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      
      const prodJson = await prodRes.json();
      const catJson = await catRes.json();

      if (prodRes.ok) setProducts(prodJson);
      if (catRes.ok) setCategories(catJson);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    const defaultCat = categories.length > 0 ? categories[0] : { id: 'sarees', name: 'Sarees' };
    setForm({
      name: '',
      price: 1999,
      mrp: 2999,
      category: defaultCat.id,
      categoryName: defaultCat.name,
      fabric: 'Pure Silk',
      color: 'Royal Gold',
      occasion: 'wedding',
      shortDescription: '',
      description: '',
      images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop'],
      sizes: ['S', 'M', 'L', 'XL'],
      isNew: true,
      isBestseller: false,
      status: 'active',
      inStock: true
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      price: p.price,
      mrp: p.mrp,
      category: p.category,
      categoryName: p.categoryName,
      fabric: p.fabric,
      color: p.color,
      occasion: p.occasion,
      shortDescription: p.shortDescription,
      description: p.description,
      images: p.images,
      sizes: p.sizes,
      isNew: p.isNew,
      isBestseller: p.isBestseller,
      status: p.status,
      inStock: p.inStock !== false && p.in_stock !== false
    });
    setIsModalOpen(true);
  };

  const handleToggleAvailability = async (p) => {
    const currentStatus = p.inStock !== false && p.in_stock !== false;
    const token = localStorage.getItem('vanya_admin_token');

    try {
      const res = await fetch(`/api/admin/products/${p.id}/availability`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ inStock: !currentStatus })
      });
      if (res.ok) {
        fetchData();
        notifyUpdate();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('vanya_admin_token');

    const url = editingProduct ? `/api/admin/products/${editingProduct.id}` : '/api/admin/products';
    const method = editingProduct ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        setIsModalOpen(false);
        fetchData();
        notifyUpdate();
      } else {
        alert("Failed to save product");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    const token = localStorage.getItem('vanya_admin_token');
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchData();
        notifyUpdate();
      }
    } catch (e) {
      console.error(e);
    }
  };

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
        setForm(prev => ({ ...prev, images: [data.imageUrl, ...prev.images] }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.fabric.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCategory === 'all' || p.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchSearch && matchCat;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <div>
          <h1 className="font-serif" style={{ fontSize: '2rem', fontWeight: 600 }}>Product Catalog Management</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Add, edit, pricing, image galleries, and variants inventory control.</p>
        </div>

        <button onClick={handleOpenAdd} className="btn btn-primary">
          <Plus size={18} /> ADD NEW PRODUCT
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        backgroundColor: '#FFFFFF',
        padding: '1rem',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--color-border)',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '240px' }}>
          <Search size={18} style={{ color: 'var(--color-text-muted)' }} />
          <input 
            type="text"
            placeholder="Search products by title, fabric, color..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', width: '100%', fontFamily: 'var(--font-sans)', fontSize: '0.9rem' }}
          />
        </div>

        {/* Dynamic Category Filter Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Category:</span>
          <select 
            value={selectedCategory} 
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{ padding: '0.4rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', fontSize: '0.85rem' }}
          >
            <option value="all">All Categories ({categories.length})</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--color-bg-primary)', borderBottom: '2px solid var(--color-border)' }}>
              <th style={{ padding: '0.85rem 1rem' }}>Product</th>
              <th style={{ padding: '0.85rem 1rem' }}>Category</th>
              <th style={{ padding: '0.85rem 1rem' }}>Price / MRP</th>
              <th style={{ padding: '0.85rem 1rem' }}>Fabric</th>
              <th style={{ padding: '0.85rem 1rem' }}>Tags</th>
              <th style={{ padding: '0.85rem 1rem' }}>Availability Status</th>
              <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(p => {
              const isInStock = p.inStock !== false && p.in_stock !== false;
              return (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <img src={p.images[0]} alt="" style={{ width: '48px', height: '62px', objectFit: 'cover', borderRadius: '4px' }} />
                      <div>
                        <strong style={{ fontSize: '0.9rem', color: 'var(--color-text-main)', display: 'block' }}>{p.name}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>SKU: {p.id}</span>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{p.categoryName}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <strong style={{ color: 'var(--color-brand-primary)' }}>{formatCurrency(p.price)}</strong>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-light)', textDecoration: 'line-through' }}>{formatCurrency(p.mrp)}</span>
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>{p.fabric}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                      {p.isNew && <span className="badge badge-new" style={{ fontSize: '0.6rem' }}>NEW</span>}
                      {p.isBestseller && <span className="badge badge-bestseller" style={{ fontSize: '0.6rem' }}>BESTSELLER</span>}
                    </div>
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <button
                      onClick={() => handleToggleAvailability(p)}
                      className="btn btn-sm"
                      style={{
                        backgroundColor: isInStock ? '#2E7D32' : '#D32F2F',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: 'var(--radius-sm)',
                        padding: '0.25rem 0.65rem',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem'
                      }}
                      title={`Click to mark ${isInStock ? 'Out of Stock' : 'In Stock'}`}
                    >
                      {isInStock ? 'IN STOCK' : 'OUT OF STOCK'}
                    </button>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.4rem' }}>
                      <button 
                        onClick={() => handleOpenEdit(p)}
                        className="btn btn-icon btn-sm"
                        title="Edit Product"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(p.id)}
                        className="btn btn-icon btn-sm"
                        style={{ color: '#D32F2F' }}
                        title="Delete Product"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)} style={{ zIndex: 1200 }}>
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '750px',
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-md)',
              padding: '2rem',
              maxHeight: '90vh',
              overflowY: 'auto',
              position: 'relative'
            }}
          >
            <button onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer' }}>
              <X size={22} />
            </button>

            <h3 className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 600, marginBottom: '1.5rem' }}>
              {editingProduct ? 'Edit Product Specification' : 'Create New Fashion Product'}
            </h3>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              <div className="input-group">
                <label className="input-label">Product Name *</label>
                <input 
                  type="text" required className="input-field"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Selling Price (₹) *</label>
                  <input 
                    type="number" required className="input-field"
                    value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">MRP Price (₹) *</label>
                  <input 
                    type="number" required className="input-field"
                    value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                  />
                </div>

                {/* DYNAMIC CATEGORY SELECTION FROM DATABASE */}
                <div className="input-group">
                  <label className="input-label">Category *</label>
                  <select 
                    className="input-field"
                    value={form.category} 
                    onChange={(e) => {
                      const selectedCat = categories.find(c => c.id === e.target.value || c.slug === e.target.value);
                      setForm({
                        ...form,
                        category: e.target.value,
                        categoryName: selectedCat ? selectedCat.name : e.target.value
                      });
                    }}
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Fabric / Material</label>
                  <input type="text" className="input-field" value={form.fabric} onChange={(e) => setForm({ ...form, fabric: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="input-label">Color Name</label>
                  <input type="text" className="input-field" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="input-label">Occasion</label>
                  <select className="input-field" value={form.occasion} onChange={(e) => setForm({ ...form, occasion: e.target.value })}>
                    <option value="wedding">Royal Wedding</option>
                    <option value="festive">Festive Glam</option>
                    <option value="office">Office Wear</option>
                    <option value="casual">Casual Breeze</option>
                    <option value="party">Party Wear</option>
                  </select>
                </div>
              </div>

              {/* Image Upload Row */}
              <div>
                <label className="input-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Product Images</label>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  {form.images.map((img, i) => (
                    <img key={i} src={img} alt="" style={{ width: '60px', height: '75px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--color-border)' }} />
                  ))}
                  <label style={{
                    width: '60px',
                    height: '75px',
                    borderRadius: '4px',
                    border: '1px dashed var(--color-brand-primary)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'var(--color-brand-primary)',
                    fontSize: '0.7rem'
                  }}>
                    <Upload size={18} /> Upload
                    <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                  </label>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Short Description</label>
                <input type="text" className="input-field" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
              </div>

              <div className="input-group">
                <label className="input-label">Full Product Story / Description</label>
                <textarea rows={3} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>

              {/* Status & Availability Toggles */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', fontSize: '0.85rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontWeight: 700, color: form.inStock ? '#2E7D32' : '#D32F2F' }}>
                  <input type="checkbox" checked={form.inStock} onChange={(e) => setForm({ ...form, inStock: e.target.checked })} accentColor="var(--color-brand-primary)" />
                  <span>Product Availability (In Stock)</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.isNew} onChange={(e) => setForm({ ...form, isNew: e.target.checked })} accentColor="var(--color-brand-primary)" />
                  <span>Mark as New Arrival</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.isBestseller} onChange={(e) => setForm({ ...form, isBestseller: e.target.checked })} accentColor="var(--color-brand-primary)" />
                  <span>Mark as Bestseller</span>
                </label>
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" style={{ marginTop: '1rem' }}>
                SAVE PRODUCT SPECIFICATIONS
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
