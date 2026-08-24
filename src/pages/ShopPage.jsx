import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { productService } from '../services/api';
import { ProductGrid } from '../components/product/ProductGrid';
import { ProductFilters } from '../components/product/ProductFilters';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { setPageTitle } from '../utils/formatters';

export const ShopPage = ({ defaultCategory = 'all' }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Parse filters from URL query parameters
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || defaultCategory,
    search: searchParams.get('search') || '',
    maxPrice: Number(searchParams.get('maxPrice')) || 15000,
    size: searchParams.get('size') || '',
    fabric: searchParams.get('fabric') || '',
    occasion: searchParams.get('occasion') || '',
    onSale: searchParams.get('sale') === 'true',
    newArrivals: searchParams.get('new') === 'true'
  });

  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Synchronize title & page data
  useEffect(() => {
    const pageCategory = defaultCategory !== 'all' ? defaultCategory : (filters.category !== 'all' ? filters.category : 'Shop All');
    setPageTitle(`Shop ${pageCategory} — Luxury Indian Ethnic Wear`);
  }, [defaultCategory, filters.category]);

  // Load Filtered Products from API Service
  useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      const queryCategory = defaultCategory !== 'all' ? defaultCategory : filters.category;
      
      const data = await productService.getProducts({
        category: queryCategory,
        search: filters.search,
        maxPrice: filters.maxPrice,
        size: filters.size,
        fabric: filters.fabric,
        occasion: filters.occasion,
        sort: sort
      });

      let finalData = data;
      if (filters.onSale) {
        finalData = finalData.filter(p => p.discount > 0);
      }
      if (filters.newArrivals) {
        finalData = finalData.filter(p => p.isNew);
      }

      setProducts(finalData);
      setIsLoading(false);
    };

    loadProducts();
  }, [filters, sort, defaultCategory]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => {
      const updated = { ...prev, [key]: value };
      // Update URL query params
      const params = new URLSearchParams();
      if (updated.category && updated.category !== 'all') params.set('category', updated.category);
      if (updated.search) params.set('search', updated.search);
      if (updated.size) params.set('size', updated.size);
      if (updated.fabric) params.set('fabric', updated.fabric);
      if (updated.occasion) params.set('occasion', updated.occasion);
      if (updated.onSale) params.set('sale', 'true');
      if (sort !== 'featured') params.set('sort', sort);
      setSearchParams(params);
      return updated;
    });
  };

  const handleResetFilters = () => {
    setFilters({
      category: defaultCategory,
      search: '',
      maxPrice: 15000,
      size: '',
      fabric: '',
      occasion: '',
      onSale: false,
      newArrivals: false
    });
    setSort('featured');
    setSearchParams(new URLSearchParams());
  };

  const getPageHeading = () => {
    if (filters.search) return `Search Results for "${filters.search}"`;
    if (defaultCategory === 'sarees' || filters.category === 'sarees') return "Pure Silk & Designer Sarees";
    if (defaultCategory === 'kurtis' || filters.category === 'kurtis') return "Lucknowi & Printed Kurtis";
    if (defaultCategory === 'kurta-sets' || filters.category === 'kurta-sets') return "Anarkali & Sharara Kurta Sets";
    if (defaultCategory === 'dresses' || filters.category === 'dresses') return "Indo-Western Ethnic Dresses";
    if (defaultCategory === 'dupattas' || filters.category === 'dupattas') return "Handwoven Statement Dupattas";
    return "Explore All Women's Fashion";
  };

  return (
    <div className="container" style={{ paddingBottom: '5rem' }}>
      
      <Breadcrumb items={[
        { label: defaultCategory !== 'all' ? defaultCategory.toUpperCase() : 'SHOP ALL' }
      ]} />

      {/* Header Banner */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        padding: '2.5rem 2rem',
        marginBottom: '2rem',
        textAlign: 'center'
      }}>
        <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 500 }}>
          {getPageHeading()}
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '0.4rem', maxWidth: '560px', marginLeft: 'auto', marginRight: 'auto' }}>
          Discover handcrafted couture designed to celebrate Indian beauty. Premium fabrics, master tailoring, and vibrant palettes.
        </p>
      </div>

      {/* Controls Bar: Count, Mobile Filter Trigger, Sort Dropdown */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 0',
        marginBottom: '1.5rem',
        borderTop: '1px solid var(--color-border)',
        borderBottom: '1px solid var(--color-border)',
        gap: '1rem'
      }}>
        <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>
          Showing <strong>{products.length}</strong> items
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Mobile Filter Button */}
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="mobile-filter-btn btn btn-secondary btn-sm"
            style={{ display: 'none' }}
          >
            <SlidersHorizontal size={16} /> Filters
          </button>

          {/* Sort Select Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
              Sort By:
            </span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                const params = new URLSearchParams(searchParams);
                params.set('sort', e.target.value);
                setSearchParams(params);
              }}
              style={{
                padding: '0.5rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)',
                backgroundColor: '#FFFFFF',
                fontSize: '0.85rem',
                fontFamily: 'var(--font-sans)',
                fontWeight: 600,
                color: 'var(--color-text-main)',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="featured">Featured Collection</option>
              <option value="newest">Newest Arrivals</option>
              <option value="bestseller">Best Selling</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '260px 1fr',
        gap: '2rem',
        alignItems: 'flex-start'
      }}>
        
        {/* Left Desktop Sidebar Filters */}
        <aside className="desktop-filters-sidebar" style={{ position: 'sticky', top: '90px' }}>
          <ProductFilters 
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
          />
        </aside>

        {/* Right Product Grid */}
        <main>
          <ProductGrid products={products} isLoading={isLoading} />
        </main>

      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="modal-backdrop" onClick={() => setIsMobileFilterOpen(false)} style={{ zIndex: 1100 }}>
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: 0,
              bottom: 0,
              left: 0,
              width: '85%',
              maxWidth: '340px',
              backgroundColor: '#FFFFFF',
              overflowY: 'auto',
              zIndex: 1101,
              animation: 'drawerSlideRight 0.3s ease'
            }}
          >
            <ProductFilters 
              filters={filters}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
              isMobileDrawer={true}
              onCloseMobile={() => setIsMobileFilterOpen(false)}
            />
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 992px) {
          .container > div:last-of-type {
            grid-template-columns: 1fr !important;
          }
          .desktop-filters-sidebar {
            display: none !important;
          }
          .mobile-filter-btn {
            display: inline-flex !important;
          }
        }
      `}</style>
    </div>
  );
};
