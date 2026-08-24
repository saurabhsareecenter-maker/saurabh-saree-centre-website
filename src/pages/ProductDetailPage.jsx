import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Heart, ShoppingBag, Zap, Truck, ShieldCheck, RefreshCw, Ruler, ChevronDown, ChevronUp, Star, CheckCircle2, ArrowRight, MessageCircle, X
} from 'lucide-react';
import { productService } from '../services/api';
import { useShop } from '../context/ShopContext';
import { RatingStars } from '../components/common/RatingStars';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { ProductGrid } from '../components/product/ProductGrid';
import { SizeGuideModal } from '../components/modals/SizeGuideModal';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { formatCurrency, calcDiscountPercent, estimateDeliveryDate, setPageTitle } from '../utils/formatters';

export const ProductDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist, showToast } = useShop();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Gallery state
  const [selectedImage, setSelectedImage] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);

  // Selection states
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Modals & Accordions
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('desc'); // 'desc' | 'fabric' | 'fit' | 'wash' | 'shipping'

  // Pincode checker
  const [pincode, setPincode] = useState('110001');
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [checkingPincode, setCheckingPincode] = useState(false);

  // Fetch product detail on slug change
  useEffect(() => {
    const loadDetail = async () => {
      setIsLoading(true);
      const data = await productService.getProductBySlug(slug);
      if (data) {
        setProduct(data);
        setSelectedImage(data.images[0]);

        // Find first size variant with stock > 0
        const availableVar = data.variants ? data.variants.find(v => Number(v.stock) > 0) : null;
        const defaultSize = availableVar ? (availableVar.size || availableVar.variant_size) : (data.sizes && data.sizes.length > 0 ? data.sizes[0] : 'Free Size');
        setSelectedSize(defaultSize);

        setPageTitle(data.name, data.shortDescription);
        
        // Fetch related products
        const related = await productService.getRelatedProducts(data.category, data.id);
        setRelatedProducts(related);

        // Initial pincode estimate
        setDeliveryInfo(estimateDeliveryDate('110001'));
      } else {
        setProduct(null);
      }
      setIsLoading(false);
      window.scrollTo(0, 0);
    };

    loadDetail();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <div className="skeleton" style={{ width: '100%', height: '500px', borderRadius: 'var(--radius-md)' }} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
        <h2 className="font-serif" style={{ fontSize: '2.5rem' }}>Product Not Found</h2>
        <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem', marginBottom: '2rem' }}>
          The requested fashion piece may have been sold out or moved.
        </p>
        <Link to="/shop" className="btn btn-primary">
          EXPLORE CATALOG
        </Link>
      </div>
    );
  }

  const isWishlisted = isInWishlist(product.id);
  const discountPercent = product.discount || calcDiscountPercent(product.price, product.mrp);

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    if (pincode.length === 6) {
      setCheckingPincode(true);
      setTimeout(() => {
        setDeliveryInfo(estimateDeliveryDate(pincode));
        setCheckingPincode(false);
        showToast(`Delivery estimate updated for pincode ${pincode}`, 'info');
      }, 300);
    } else {
      showToast("Please enter a valid 6-digit Pincode", 'error');
    }
  };

  const isProductDisabled = product.inStock === false || product.in_stock === false;
  const currentVarCheck = product.variants ? product.variants.find(v => (v.size || v.variant_size) === selectedSize) : null;
  const isVariantDepletedCheck = currentVarCheck ? Number(currentVarCheck.stock) <= 0 : false;
  const allVariantsDepletedCheck = product.variants && product.variants.length > 0 && product.variants.every(v => Number(v.stock) <= 0);
  const isCurrentSelectionOutOfStock = isProductDisabled || isVariantDepletedCheck || allVariantsDepletedCheck;

  const handleAddToCart = () => {
    if (isCurrentSelectionOutOfStock) {
      showToast("Sorry, this item/size is currently out of stock", "error");
      return;
    }
    addToCart(product, selectedSize, product.color, quantity);
  };

  const handleBuyNow = () => {
    if (isCurrentSelectionOutOfStock) {
      showToast("Sorry, this item/size is currently out of stock", "error");
      return;
    }
    addToCart(product, selectedSize, product.color, quantity);
    navigate('/checkout');
  };

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <Breadcrumb items={[
        { label: (product.categoryName || product.category || "Shop").toUpperCase(), link: `/${product.category}` },
        { label: product.name }
      ]} />
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '3rem',
        alignItems: 'flex-start',
        marginBottom: '5rem'
      }}>
        
        {/* LEFT: Image Gallery */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'sticky', top: '90px' }}>
          
          {/* Main Hero Preview */}
          <div 
            onClick={() => setIsZoomed(!isZoomed)}
            style={{
              position: 'relative',
              width: '100%',
              paddingTop: '125%',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              backgroundColor: '#FAF8F5',
              border: '1px solid var(--color-border)',
              cursor: 'zoom-in'
            }}
          >
            <img 
              src={selectedImage} 
              alt={product.name} 
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.5s ease',
                transform: isZoomed ? 'scale(1.4)' : 'scale(1)'
              }}
            />
            {discountPercent > 0 && (
              <span className="badge badge-sale" style={{ position: 'absolute', top: '1rem', left: '1rem', zIndex: 2 }}>
                {discountPercent}% OFF
              </span>
            )}
          </div>

          {/* Thumbnail Strip */}
          <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
            {product.images.map((img, idx) => (
              <img 
                key={idx}
                src={img} 
                alt="" 
                onClick={() => setSelectedImage(img)}
                style={{
                  width: '75px',
                  height: '95px',
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  border: selectedImage === img ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                  opacity: selectedImage === img ? 1 : 0.6,
                  transition: 'all 0.2s ease'
                }}
              />
            ))}
          </div>

        </div>

        {/* RIGHT: Product Details & Buying Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--color-accent-gold)', textTransform: 'uppercase' }}>
              VANYA COUTURE • {product.categoryName}
            </span>
            <h1 className="font-serif" style={{ fontSize: '2.25rem', fontWeight: 500, marginTop: '0.35rem', lineHeight: 1.2 }}>
              {product.name}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.75rem' }}>
              <RatingStars rating={product.rating} reviewsCount={product.reviews} size={16} />
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>| SKUID: {product.id}</span>
            </div>
          </div>

          {/* Price Bar */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', padding: '1rem 0', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
            <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-brand-primary)' }}>
              {formatCurrency(product.price)}
            </span>
            {product.mrp > product.price && (
              <span style={{ fontSize: '1.25rem', color: 'var(--color-text-light)', textDecoration: 'line-through' }}>
                {formatCurrency(product.mrp)}
              </span>
            )}
            {discountPercent > 0 && (
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#2E7D32', backgroundColor: 'rgba(76, 175, 80, 0.1)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                Save {formatCurrency(product.mrp - product.price)} ({discountPercent}%)
              </span>
            )}
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginLeft: 'auto' }}>
              Inclusive of all taxes
            </span>
          </div>

          {/* Short Description */}
          <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', lineHeight: '1.6' }}>
            {product.shortDescription}
          </p>

          {/* Color Selector */}
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              COLOR: <span style={{ fontWeight: 500, color: 'var(--color-text-muted)' }}>{product.color}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: product.colorHex || '#6B1D2F',
                border: '3px solid #FFFFFF',
                boxShadow: '0 0 0 2px var(--color-brand-primary)'
              }} />
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-main)', fontWeight: 500 }}>{product.color}</span>
            </div>
          </div>

          {/* Size Selector + Size Guide Modal Trigger */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  SELECT SIZE:
                </span>
                <button 
                  onClick={() => setIsSizeGuideOpen(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-brand-primary)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                >
                  <Ruler size={14} /> Size Guide
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {product.sizes.map((sz, idx) => {
                  const vMatch = product.variants ? product.variants.find(v => (v.size || v.variant_size) === sz) : null;
                  const isProdDisabled = product.inStock === false || product.in_stock === false;
                  const isVarDepleted = vMatch ? Number(vMatch.stock) <= 0 : false;
                  const isOutOfStock = isProdDisabled || isVarDepleted;

                  return (
                    <button
                      key={idx}
                      onClick={() => !isOutOfStock && setSelectedSize(sz)}
                      disabled={isOutOfStock}
                      style={{
                        padding: '0.65rem 1.1rem',
                        borderRadius: 'var(--radius-sm)',
                        border: selectedSize === sz ? '2px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                        backgroundColor: selectedSize === sz ? 'var(--color-brand-subtle)' : (isOutOfStock ? '#F5F5F5' : '#FFFFFF'),
                        color: isOutOfStock ? '#A0A0A0' : (selectedSize === sz ? 'var(--color-brand-primary)' : 'var(--color-text-main)'),
                        fontWeight: selectedSize === sz ? 700 : 500,
                        cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                        fontSize: '0.9rem',
                        textDecoration: isOutOfStock ? 'line-through' : 'none',
                        position: 'relative'
                      }}
                      title={isOutOfStock ? `${sz} is currently Out of Stock` : `Select ${sz}`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Modifier */}
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>
              QUANTITY:
            </span>
            <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', backgroundColor: '#FFFFFF' }}>
              <button 
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                style={{ padding: '0.5rem 1rem', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '1rem' }}
              >
                -
              </button>
              <span style={{ padding: '0.5rem 1.25rem', fontSize: '1rem', fontWeight: 700 }}>{quantity}</span>
              <button 
                onClick={() => setQuantity(q => q + 1)}
                style={{ padding: '0.5rem 1rem', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '1rem' }}
              >
                +
              </button>
            </div>
          </div>

          {/* Out of Stock Check for Selected Size */}
          {(() => {
            const currentVar = product.variants ? product.variants.find(v => (v.size || v.variant_size) === selectedSize) : null;
            const isProdDisabled = product.inStock === false || product.in_stock === false;
            const isVarDepleted = currentVar ? Number(currentVar.stock) <= 0 : false;
            const allVarDepleted = product.variants && product.variants.length > 0 && product.variants.every(v => Number(v.stock) <= 0);
            const selectedOutOfStock = isProdDisabled || isVarDepleted || allVarDepleted;

            return (
              <div>
                {selectedOutOfStock && (
                  <div style={{ backgroundColor: 'rgba(211, 47, 47, 0.1)', color: '#D32F2F', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <X size={16} /> Size {selectedSize} is currently Out of Stock
                  </div>
                )}

                {/* Action Buttons: Add to Cart, Buy Now, WhatsApp Inquiry, Wishlist */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.5rem' }}>
                  {!selectedOutOfStock ? (
                    <>
                      <button 
                        onClick={handleAddToCart}
                        className="btn btn-primary btn-lg"
                        style={{ flex: 1, minWidth: '160px' }}
                      >
                        <ShoppingBag size={18} /> ADD TO BAG
                      </button>

                      <button 
                        onClick={handleBuyNow}
                        className="btn btn-gold btn-lg"
                        style={{ flex: 1, minWidth: '160px' }}
                      >
                        <Zap size={18} /> BUY NOW
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={async () => {
                        const contact = prompt(`Enter your Email or WhatsApp Phone to be notified when ${product.name} (${selectedSize}) is back in stock:`);
                        if (contact && contact.trim()) {
                          try {
                            const res = await fetch('/api/notifications/request', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                productId: product.id,
                                productName: product.name,
                                variantSize: selectedSize,
                                contactInfo: contact.trim()
                              })
                            });
                            const result = await res.json();
                            showToast(result.message || "We will notify you as soon as stock arrives!", "success");
                          } catch (e) {
                            showToast("Failed to record notification request", "error");
                          }
                        }
                      }}
                      className="btn btn-outline-gold btn-lg"
                      style={{ flex: '1 1 100%', borderColor: 'var(--color-brand-primary)', color: 'var(--color-brand-primary)', fontWeight: 700 }}
                    >
                      🔔 NOTIFY ME WHEN AVAILABLE ({selectedSize})
                    </button>
                  )}

                  <a
                    href={`https://wa.me/919044653880?text=${encodeURIComponent(`Hello Saurabh Saree Center, I am interested in ${product.name}. Please share more details.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-lg"
                    style={{
                      flex: '1 1 100%',
                      minWidth: '180px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      backgroundColor: '#25D366',
                      color: '#FFFFFF',
                      border: 'none',
                      textDecoration: 'none'
                    }}
                  >
                    <WhatsAppIcon size={20} /> INQUIRE ON WHATSAPP
                  </a>

                  <button
                    onClick={() => toggleWishlist(product)}
                    className="btn btn-icon"
                    style={{ width: '50px', height: '50px', color: isWishlisted ? 'var(--color-brand-primary)' : 'var(--color-text-main)' }}
                    title="Add to Wishlist"
                  >
                    <Heart size={20} fill={isWishlisted ? "var(--color-brand-primary)" : "none"} />
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Pincode Delivery Checker Box */}
          <div style={{
            backgroundColor: 'var(--color-bg-primary)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            marginTop: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              <Truck size={18} style={{ color: 'var(--color-brand-primary)' }} />
              <span>ESTIMATE DELIVERY</span>
            </div>

            <form onSubmit={handlePincodeCheck} style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit Pincode"
                style={{
                  flex: 1,
                  padding: '0.6rem 0.85rem',
                  fontSize: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  outline: 'none'
                }}
              />
              <button type="submit" className="btn btn-secondary btn-sm" disabled={checkingPincode}>
                {checkingPincode ? 'Checking...' : 'CHECK'}
              </button>
            </form>

            {deliveryInfo && (
              <div style={{ marginTop: '0.85rem', fontSize: '0.825rem', color: 'var(--color-text-main)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#2E7D32', fontWeight: 600 }}>
                  <CheckCircle2 size={15} /> Expected Delivery by {deliveryInfo.dateString}
                </div>
                <div style={{ color: 'var(--color-text-muted)' }}>
                  • Free Express Shipping available on this item
                </div>
              </div>
            )}
          </div>

          {/* Secure Badges */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', paddingTop: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              <ShieldCheck size={18} style={{ color: 'var(--color-accent-gold)' }} />
              <span>100% Handloom Certified Quality</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              <RefreshCw size={18} style={{ color: 'var(--color-accent-gold)' }} />
              <span>7-Day Easy Doorstep Exchange</span>
            </div>
          </div>

        </div>
      </div>

      {/* Accordion / Detailed Tabs */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        padding: '2rem',
        marginBottom: '5rem'
      }}>
        <div style={{ display: 'flex', gap: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', overflowX: 'auto' }}>
          <button 
            onClick={() => setActiveTab('desc')}
            className={`tab-btn ${activeTab === 'desc' ? 'active' : ''}`}
          >
            Product Description
          </button>
          <button 
            onClick={() => setActiveTab('fabric')}
            className={`tab-btn ${activeTab === 'fabric' ? 'active' : ''}`}
          >
            Fabric & Material
          </button>
          <button 
            onClick={() => setActiveTab('fit')}
            className={`tab-btn ${activeTab === 'fit' ? 'active' : ''}`}
          >
            Size & Fit
          </button>
          <button 
            onClick={() => setActiveTab('wash')}
            className={`tab-btn ${activeTab === 'wash' ? 'active' : ''}`}
          >
            Wash Care Instructions
          </button>
          <button 
            onClick={() => setActiveTab('reviews')}
            className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          >
            Customer Reviews ({product.reviews || 0})
          </button>
        </div>

        <div style={{ paddingTop: '1.5rem', lineHeight: 1.7, fontSize: '0.925rem', color: 'var(--color-text-main)' }}>
          {activeTab === 'reviews' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <h4 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Customer Reviews</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <RatingStars rating={product.rating} reviewsCount={product.reviews} size={16} />
                    <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>{product.rating} out of 5</span>
                  </div>
                </div>
                <button 
                  onClick={async () => {
                    const revName = prompt("Enter your Name:", user ? user.name : "Satisfied Customer");
                    if (!revName) return;
                    const revCity = prompt("Enter your City:", "Delhi");
                    const revRating = prompt("Enter Rating (1 to 5):", "5");
                    const revText = prompt("Write your review:");
                    if (revText && revText.trim()) {
                      try {
                        const res = await fetch('/api/reviews', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            productId: product.id,
                            customerName: revName,
                            city: revCity || 'India',
                            rating: Number(revRating) || 5,
                            reviewText: revText.trim()
                          })
                        });
                        if (res.ok) {
                          showToast("Review submitted successfully! Thank you for your feedback.", "success");
                        }
                      } catch (e) {
                        showToast("Failed to submit review", "error");
                      }
                    }
                  }}
                  className="btn btn-outline-gold btn-sm"
                >
                  WRITE A REVIEW
                </button>
              </div>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                All reviews are written by verified patrons of Saurabh Saree Center and checked for authenticity.
              </p>
            </div>
          )}
          {activeTab === 'desc' && (
            <div>
              <p>{product.description}</p>
              <p style={{ marginTop: '1rem', color: 'var(--color-text-muted)' }}>
                Handcrafted with pride in India. Slight variations in weave textures, zari luster or block prints are characteristic of authentic handloomed ethnic garments.
              </p>
            </div>
          )}

          {activeTab === 'fabric' && (
            <div>
              <p><strong>Fabric Specification:</strong> {product.details.fabricMaterial}</p>
              <p style={{ marginTop: '0.5rem' }}>• 100% genuine weave tested for color fastness.</p>
              <p>• Breathable lining used to ensure comfort during long festive events.</p>
            </div>
          )}

          {activeTab === 'fit' && (
            <div>
              <p><strong>Fit Type:</strong> {product.details.sizeFit}</p>
              <p style={{ marginTop: '0.5rem' }}>• Model height: 5'8" wearing size S.</p>
              <p>• Tailored according to standard Indian festive sizing standards.</p>
            </div>
          )}

          {activeTab === 'wash' && (
            <div>
              <p><strong>Care Advice:</strong> {product.details.washCare}</p>
              <p style={{ marginTop: '0.5rem' }}>• Do not wring or tumble dry heavy embroidered pieces.</p>
              <p>• Iron on reverse side using steam at low temperature.</p>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div>
              <p><strong>Dispatch & Returns:</strong> {product.details.shipping}</p>
              <p style={{ marginTop: '0.5rem' }}>• Orders dispatched within 24 hours of placement.</p>
              <p>• 7-day doorstep pickup available for size exchanges or returns.</p>
            </div>
          )}
        </div>
      </div>

      {/* Related Products: You May Also Like */}
      {relatedProducts.length > 0 && (
        <section>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.15em', color: 'var(--color-accent-gold)', textTransform: 'uppercase' }}>
              Complete Your Wardrobe
            </span>
            <h2 className="font-serif" style={{ fontSize: '2.25rem', fontWeight: 500, marginTop: '0.25rem' }}>
              You May Also Like
            </h2>
          </div>

          <ProductGrid products={relatedProducts} />
        </section>
      )}

      {/* Size Guide Modal */}
      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />

      <style>{`
        .tab-btn {
          background: none;
          border: none;
          font-family: var(--font-sans);
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--color-text-muted);
          cursor: pointer;
          padding: 0.5rem 0;
          position: relative;
          white-space: nowrap;
        }
        .tab-btn.active {
          color: var(--color-brand-primary);
        }
        .tab-btn.active::after {
          content: '';
          position: absolute;
          bottom: -1rem;
          left: 0;
          right: 0;
          height: 2px;
          background-color: var(--color-brand-primary);
        }
        @media (max-width: 992px) {
          .container > div:first-of-type {
            grid-template-columns: 1fr !important;
          }
          .container > div:first-of-type > div:first-of-type {
            position: relative !important;
            top: 0 !important;
          }
        }
      `}</style>
    </div>
  );
};
