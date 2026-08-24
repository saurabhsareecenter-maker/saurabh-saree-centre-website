import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, RefreshCw, Truck, Lock, Youtube, CheckCircle } from 'lucide-react';
import { productService, reviewsService, getApiUrl } from '../services/api';
import { ProductGrid } from '../components/product/ProductGrid';
import { occasions } from '../data/products';
import { RatingStars } from '../components/common/RatingStars';
import { setPageTitle, resolveImageUrl } from '../utils/formatters';
import { useShop } from '../context/ShopContext';
import { HeroBannerSection } from '../components/home/HeroBannerSection';

export const Homepage = () => {
  const [categories, setCategories] = useState([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [isFeaturedLoading, setIsFeaturedLoading] = useState(true);

  const [bestsellerProducts, setBestsellerProducts] = useState([]);
  const [isBestsellersLoading, setIsBestsellersLoading] = useState(true);

  const [saleProducts, setSaleProducts] = useState([]);
  const [isSaleLoading, setIsSaleLoading] = useState(true);

  const [promoBanner, setPromoBanner] = useState(null);
  const [latestYtVideo, setLatestYtVideo] = useState(null);
  const [dynamicReviews, setDynamicReviews] = useState([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const { showToast } = useShop();

  // 1. Fetch Categories Independently
  useEffect(() => {
    let isMounted = true;
    fetch(getApiUrl('/api/categories?t=' + Date.now()))
      .then(res => res.json())
      .then(data => {
        if (isMounted && Array.isArray(data)) {
          setCategories(data);
        }
      })
      .catch(err => {
        console.error("Error loading categories:", err);
        productService.getCategories().then(cats => {
          if (isMounted && Array.isArray(cats)) setCategories(cats);
        });
      })
      .finally(() => {
        if (isMounted) setIsCategoriesLoading(false);
      });

    return () => { isMounted = false; };
  }, []);

  // 2. Fetch Products & Separate into Collections Independently
  useEffect(() => {
    let isMounted = true;
    fetch(getApiUrl('/api/products?t=' + Date.now()))
      .then(res => res.json())
      .then(data => {
        if (!isMounted || !Array.isArray(data)) return;

        // Featured / Latest Products (slice 8)
        const latest = data.slice(0, 8);
        setFeaturedProducts(latest);
        setIsFeaturedLoading(false);

        // Bestseller Products
        let bests = data.filter(p => p.isBestseller || p.is_bestseller);
        if (bests.length === 0) bests = data.slice(0, 8);
        setBestsellerProducts(bests.slice(0, 8));
        setIsBestsellersLoading(false);

        // Sale Products (products with active discount or mrp > price)
        const sales = data.filter(p => (p.discount && p.discount > 0) || (p.mrp && p.mrp > p.price));
        setSaleProducts(sales.slice(0, 8));
        setIsSaleLoading(false);
      })
      .catch(err => {
        console.error("Error loading products:", err);
        if (isMounted) {
          setIsFeaturedLoading(false);
          setIsBestsellersLoading(false);
          setIsSaleLoading(false);
        }
      });

    return () => { isMounted = false; };
  }, []);

  // 3. Fetch CMS, Youtube & Reviews Independently
  useEffect(() => {
    let isMounted = true;

    setPageTitle("Saurabh Saree Center — Royal Ethnic Wear & Couture");

    productService.getHomepageCMS().then(cms => {
      if (isMounted && cms) {
        setPromoBanner(cms.promoBanner || (cms.promoBanners && cms.promoBanners[0]) || null);
      }
    });

    productService.getLatestYoutubeVideo().then(yt => {
      if (isMounted && yt) setLatestYtVideo(yt);
    });

    reviewsService.getPublishedReviews().then(revs => {
      if (isMounted && Array.isArray(revs)) setDynamicReviews(revs);
    });

    return () => { isMounted = false; };
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      setIsSubscribed(true);
      showToast("Thank you for subscribing to Saurabh Saree Center Updates!", "success");
      setNewsletterEmail('');
    }
  };

  const promoImage = promoBanner ? resolveImageUrl(promoBanner.image_url) : "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=1400&auto=format&fit=crop";
  const promoTitle = promoBanner ? promoBanner.title : "YOUR STYLE. YOUR STATEMENT.";
  const promoSubtitle = promoBanner ? promoBanner.subtitle : "Handcrafted with pure silk, zari brocades, and intricate hand embroidery. Experience luxury Indian wear delivered directly to your doorstep.";
  const promoBtnText = promoBanner ? promoBanner.button_text : "SHOP THE COLLECTION";
  const promoBtnUrl = promoBanner ? promoBanner.button_url : "/shop?sale=true";

  const activeYtVideoId = (latestYtVideo && latestYtVideo.videoId) ? latestYtVideo.videoId : 'lNwknkEFea8';

  return (
    <div className="homepage-main-container" style={{ display: 'flex', flexDirection: 'column', gap: '5rem', paddingBottom: '4rem' }}>
      
      {/* 1. Dynamic Multi-Banner Hero Auto-Slider Section (100% Database Driven & Aspect Ratio Responsive) */}
      <HeroBannerSection />

      {/* 2. Shop By Category / Featured Categories */}
      <section className="container">
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--color-accent-gold)', textTransform: 'uppercase' }}>
            Handcrafted Curations
          </span>
          <h2 className="font-serif" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 500, marginTop: '0.25rem' }}>
            Shop By Category
          </h2>
          <div style={{ width: '60px', height: '2px', backgroundColor: 'var(--color-accent-gold)', margin: '0.75rem auto 0' }} />
        </div>

        {isCategoriesLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-sm)' }} />
            ))}
          </div>
        ) : categories && categories.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1.25rem'
          }}>
            {categories.filter(cat => cat.is_active !== false && cat.isActive !== false).map(cat => {
              const catImg = resolveImageUrl(cat.image) || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop';
              const catSlug = cat.slug || cat.id;

              return (
                <Link 
                  key={cat.id || catSlug} 
                  to={`/category/${catSlug}`}
                  className="category-card"
                  style={{
                    position: 'relative',
                    height: '320px',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    textDecoration: 'none',
                    color: '#FFFFFF',
                    display: 'block'
                  }}
                >
                  <img 
                    src={catImg} 
                    alt={cat.name} 
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center top',
                      transition: 'transform 0.6s ease'
                    }}
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop';
                    }}
                  />
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(28, 25, 23, 0.85) 0%, rgba(28, 25, 23, 0.2) 60%, rgba(0, 0, 0, 0) 100%)',
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    alignItems: 'flex-start'
                  }}>
                    <h3 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 600, color: '#FFFFFF', marginBottom: '0.2rem' }}>
                      {cat.name}
                    </h3>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'var(--color-accent-gold)',
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem'
                    }}>
                      Explore <ArrowRight size={13} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : null}
      </section>

      {/* 3. Featured / Latest Products Section */}
      <section className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem', gap: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--color-brand-primary)', textTransform: 'uppercase' }}>
              LATEST FROM OUR COLLECTION
            </span>
            <h2 className="font-serif" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 500, marginTop: '0.25rem' }}>
              Featured Collection
            </h2>
          </div>
          <Link to="/shop" className="btn btn-outline-gold">
            VIEW ALL COLLECTION <ArrowRight size={16} />
          </Link>
        </div>

        <ProductGrid products={featuredProducts} isLoading={isFeaturedLoading} />
      </section>

      {/* 4. Festive Special Offers Section (Rendered only if sale products exist) */}
      {saleProducts && saleProducts.length > 0 && (
        <section className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem', gap: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.2em', color: '#D32F2F', textTransform: 'uppercase' }}>
                SPECIAL SAVINGS
              </span>
              <h2 className="font-serif" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 500, marginTop: '0.25rem' }}>
                Special Offers
              </h2>
            </div>
            <Link to="/shop?sale=true" className="btn btn-outline-gold">
              EXPLORE ALL OFFERS <ArrowRight size={16} />
            </Link>
          </div>

          <ProductGrid products={saleProducts} isLoading={isSaleLoading} />
        </section>
      )}

      {/* 5. Shop By Occasion Editorial */}
      <section style={{ backgroundColor: 'var(--color-bg-subtle)', padding: '4rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--color-accent-gold)', textTransform: 'uppercase' }}>
              Tailored For Every Moment
            </span>
            <h2 className="font-serif" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 500, marginTop: '0.25rem' }}>
              Shop By Occasion
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              From festive celebrations to daily casual grace, find your perfect ensemble.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1.25rem'
          }}>
            {occasions.map(occ => (
              <Link 
                key={occ.id} 
                to={`/shop?occasion=${occ.id}`}
                className="occasion-card"
                style={{
                  position: 'relative',
                  height: '260px',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  textDecoration: 'none'
                }}
              >
                <img 
                  src={occ.image} 
                  alt={occ.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(28, 25, 23, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '1rem',
                  textAlign: 'center',
                  transition: 'background-color 0.3s ease'
                }}>
                  <h3 className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 600, color: '#FFFFFF', letterSpacing: '0.05em' }}>
                    {occ.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Best Sellers Section */}
      <section className="container">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem', gap: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--color-brand-primary)', textTransform: 'uppercase' }}>
              MOST LOVED BY WOMEN
            </span>
            <h2 className="font-serif" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 500, marginTop: '0.25rem' }}>
              Best Sellers
            </h2>
          </div>
          <Link to="/shop?sort=bestseller" className="btn btn-outline-gold">
            EXPLORE ALL BESTSELLERS <ArrowRight size={16} />
          </Link>
        </div>

        <ProductGrid products={bestsellerProducts} isLoading={isBestsellersLoading} />
      </section>

      {/* 7. Dynamic Promotional Editorial Banner */}
      <section className="container">
        <div style={{
          position: 'relative',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          minHeight: '380px',
          display: 'flex',
          alignItems: 'center',
          background: `linear-gradient(90deg, rgba(107, 29, 47, 0.95) 0%, rgba(107, 29, 47, 0.7) 50%, rgba(107, 29, 47, 0.2) 100%), url("${promoImage}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#FFFFFF',
          padding: '3.5rem 2.5rem'
        }}>
          <div style={{ maxWidth: '540px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--color-accent-gold)', textTransform: 'uppercase' }}>
              Limited Edition Couture
            </span>
            <h2 className="font-serif" style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', fontWeight: 500, color: '#FFFFFF', marginTop: '0.5rem', lineHeight: 1.15 }}>
              {promoTitle}
            </h2>
            <p style={{ fontSize: '0.95rem', color: '#F7F3E9', marginTop: '0.75rem', marginBottom: '1.75rem', lineHeight: 1.6 }}>
              {promoSubtitle}
            </p>
            <Link to={promoBtnUrl} className="btn btn-gold btn-lg">
              {promoBtnText} <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Why Choose Us (Benefits) */}
      <section className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.5rem',
          backgroundColor: '#FFFFFF',
          padding: '2.5rem 1.75rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'var(--color-brand-subtle)', color: 'var(--color-brand-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <ShieldCheck size={24} />
            </div>
            <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 700 }}>Premium Quality</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.3rem' }}>Authentic pure fabrics & handloom weaving directly from certified artisans.</p>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'var(--color-brand-subtle)', color: 'var(--color-brand-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <RefreshCw size={24} />
            </div>
            <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 700 }}>Easy Returns</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.3rem' }}>Enjoy 7-day hassle-free doorstep pickup & quick size exchanges.</p>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'var(--color-brand-subtle)', color: 'var(--color-brand-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Lock size={24} />
            </div>
            <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 700 }}>Secure Payments</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.3rem' }}>100% encrypted checkout via UPI, Cards, and NetBanking.</p>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'var(--color-brand-subtle)', color: 'var(--color-brand-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
              <Truck size={24} />
            </div>
            <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', fontWeight: 700 }}>Fast Delivery</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.3rem' }}>Free express dispatch on orders above ₹999 across all pincodes.</p>
          </div>
        </div>
      </section>

      {/* 9. Customer Reviews Section */}
      {dynamicReviews && dynamicReviews.length > 0 && (
        <section className="container">
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--color-accent-gold)', textTransform: 'uppercase' }}>
              Real Stories & Love
            </span>
            <h2 className="font-serif" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 500, marginTop: '0.25rem' }}>
              What Our Customers Say
            </h2>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Real experiences from customers who shop with Saurabh Saree Centre.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.25rem'
          }}>
            {dynamicReviews.slice(0, 3).map(rev => (
              <div 
                key={rev.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div>
                  <RatingStars rating={rev.rating} size={14} />
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-main)', fontStyle: 'italic', marginTop: '0.75rem', lineHeight: '1.6' }}>
                    "{rev.reviewText}"
                  </p>

                  {(rev.customerPhoto || rev.customerVideo) && (
                    <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                      {rev.customerPhoto && (
                        <img src={resolveImageUrl(rev.customerPhoto)} alt="Customer Photo" style={{ width: '45px', height: '45px', borderRadius: '4px', objectFit: 'cover' }} />
                      )}
                      {rev.customerVideo && (
                        <video src={resolveImageUrl(rev.customerVideo)} style={{ width: '65px', height: '45px', borderRadius: '4px', objectFit: 'cover' }} />
                      )}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem' }}>
                  <img 
                    src={resolveImageUrl(rev.customerImage) || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100'} 
                    alt={rev.customerName}
                    style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <h5 style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', fontWeight: 700 }}>{rev.customerName}</h5>
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                      {rev.location ? `${rev.location} • ` : ''}{rev.verifiedBuyer ? 'Verified Buyer' : 'Customer'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/reviews" className="btn btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              VIEW ALL CUSTOMER REVIEWS <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* 10. YouTube Video Showcase */}
      <section className="container">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#FF0000', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase' }}>
            <Youtube size={20} /> SAURABH SAREE CENTER
          </div>
          <h2 className="font-serif" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.25rem)', fontWeight: 500, marginTop: '0.25rem' }}>
            Follow Us On YouTube
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Watch live saree unboxing, fabric guides, and wedding collection previews.
          </p>
        </div>

        <div style={{
          position: 'relative',
          paddingTop: '56.25%',
          width: '100%',
          maxWidth: '900px',
          margin: '0 auto',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <iframe 
            src={`https://www.youtube.com/embed/${activeYtVideoId}?autoplay=0&rel=0&modestbranding=1`}
            title="Saurabh Saree Center YouTube Video"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              border: 0
            }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </section>

      {/* 11. Newsletter Subscription Bar */}
      <section style={{ backgroundColor: 'var(--color-brand-primary)', color: '#FFFFFF', padding: '3.5rem 1.5rem', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '650px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--color-accent-gold)', textTransform: 'uppercase' }}>
            JOIN OUR ROYAL CLUB
          </span>
          <h2 className="font-serif" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', fontWeight: 500, marginTop: '0.25rem', color: '#FFFFFF' }}>
            Receive VIP Festive Offers
          </h2>
          <p style={{ fontSize: '0.9rem', color: '#E7E5E4', marginTop: '0.5rem', marginBottom: '1.75rem' }}>
            Subscribe to receive new arrival alerts, secret sales, and exclusive discount codes directly on WhatsApp & Email.
          </p>

          {isSubscribed ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(255, 255, 255, 0.15)', padding: '0.75rem 1.5rem', borderRadius: '4px', color: '#FFFFFF' }}>
              <CheckCircle size={20} style={{ color: 'var(--color-accent-gold)' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Thank you for subscribing! Check your inbox soon.</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' }}>
              <input 
                type="email" 
                placeholder="Enter your email address..." 
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
                style={{
                  flex: '1 1 260px',
                  maxWidth: '380px',
                  padding: '0.75rem 1.25rem',
                  borderRadius: '4px',
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.9rem'
                }}
              />
              <button type="submit" className="btn btn-gold" style={{ padding: '0.75rem 1.5rem', fontWeight: 700 }}>
                SUBSCRIBE
              </button>
            </form>
          )}
        </div>
      </section>

    </div>
  );
};
