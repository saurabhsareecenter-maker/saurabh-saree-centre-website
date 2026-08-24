import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { resolveImageUrl } from '../../utils/formatters';
import { getApiUrl } from '../../services/api';

export const HeroBannerSection = () => {
  const [heroBanners, setHeroBanners] = useState([]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [aspectRatios, setAspectRatios] = useState({});

  const fetchHeroBanners = async () => {
    setIsLoading(true);
    try {
      // 1. Primary: Environment-aware Hero API with cache-busting
      const res = await fetch(getApiUrl('/api/homepage/hero-banners?t=' + Date.now()));
      if (res.ok) {
        const data = await res.json();
        if (data && data.success && Array.isArray(data.heroBanners) && data.heroBanners.length > 0) {
          setHeroBanners(data.heroBanners);
          setIsLoading(false);
          return;
        }
      }
    } catch (e1) {
      console.warn("Primary fetch /api/homepage/hero-banners failed, trying fallback endpoint", e1);
    }

    try {
      // 2. Direct Fallback
      const resFallback = await fetch(getApiUrl('/api/homepage?t=' + Date.now()));
      if (resFallback.ok) {
        const dataFallback = await resFallback.json();
        if (dataFallback && Array.isArray(dataFallback.heroBanners)) {
          setHeroBanners(dataFallback.heroBanners);
        }
      }
    } catch (e2) {
      console.error("Fallback fetchHeroBanners failed:", e2);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHeroBanners();

    // Listen for real-time Homepage CMS updates across browser tabs
    let channel;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      channel = new BroadcastChannel('vanya_cms_channel');
      channel.onmessage = (event) => {
        if (event.data && (event.data.type === 'BANNER_UPDATED' || event.data.type === 'CMS_REFRESH' || event.data.type === 'CMS_UPDATED')) {
          fetchHeroBanners();
        }
      };
    }

    const handleStorageChange = (e) => {
      if (e.key === 'vanya_cms_last_updated') {
        fetchHeroBanners();
      }
    };

    const handleFocus = () => {
      fetchHeroBanners();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      if (channel) channel.close();
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  // Safe Slide Index clamping
  useEffect(() => {
    if (heroBanners && heroBanners.length > 0 && currentSlideIndex >= heroBanners.length) {
      setCurrentSlideIndex(0);
    }
  }, [heroBanners, currentSlideIndex]);

  // Auto-Slide Effect every 4000ms (4 seconds)
  useEffect(() => {
    if (!heroBanners || heroBanners.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentSlideIndex(prev => (prev + 1) % heroBanners.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [heroBanners]);

  const activeBanner = (heroBanners && heroBanners.length > 0)
    ? heroBanners[currentSlideIndex % heroBanners.length]
    : null;

  const activeBannerKey = activeBanner ? (activeBanner.id || currentSlideIndex) : null;
  const currentRatio = (activeBannerKey && aspectRatios[activeBannerKey]) ? aspectRatios[activeBannerKey] : (16 / 7);

  const handleImageLoad = (bannerKey, e) => {
    const nw = e.currentTarget.naturalWidth;
    const nh = e.currentTarget.naturalHeight;
    if (nw && nh && nh > 0) {
      const ratio = nw / nh;
      setAspectRatios(prev => ({ ...prev, [bannerKey]: ratio }));
    }
  };

  return (
    <section 
      className="hero-slider-section" 
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: `${currentRatio}`,
        maxHeight: '85vh',
        overflow: 'hidden',
        backgroundColor: '#FAFAFA',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'aspect-ratio 0.4s ease-in-out'
      }}
    >
      {heroBanners && heroBanners.length > 0 ? (
        heroBanners.map((banner, idx) => {
          const bannerKey = banner.id || idx;
          const isCurrent = idx === (currentSlideIndex % heroBanners.length);
          const rawUrl = banner.image_url || banner.imageUrl || banner.image;
          const bannerImg = resolveImageUrl(rawUrl);
          const bannerLink = banner.button_url || banner.buttonUrl || banner.targetUrl;
          const bTitle = banner.title;
          const bSub = banner.subtitle;
          const bBtn = banner.button_text || banner.buttonText;
          const hasText = Boolean(bTitle || bSub || bBtn);

          return (
            <div 
              key={bannerKey}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                opacity: isCurrent ? 1 : 0,
                visibility: isCurrent ? 'visible' : 'hidden',
                transition: 'opacity 0.5s ease-in-out, visibility 0.5s ease-in-out',
                zIndex: isCurrent ? 1 : 0,
                pointerEvents: isCurrent ? 'auto' : 'none'
              }}
            >
              {bannerLink && !hasText ? (
                <Link to={bannerLink} style={{ display: 'block', width: '100%', height: '100%' }}>
                  <img 
                    src={bannerImg} 
                    alt={bTitle || "Saurabh Saree Center Banner"} 
                    className="hero-banner-img"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      objectPosition: 'center center',
                      display: 'block'
                    }} 
                    onLoad={(e) => handleImageLoad(bannerKey, e)}
                    onError={(e) => {
                      if (rawUrl && typeof rawUrl === 'string' && rawUrl.startsWith('/uploads/')) {
                        const fallback = `http://localhost:5000${rawUrl}`;
                        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                      }
                    }}
                  />
                </Link>
              ) : (
                <img 
                  src={bannerImg} 
                  alt={bTitle || "Saurabh Saree Center Banner"} 
                  className="hero-banner-img"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    objectPosition: 'center center',
                    display: 'block'
                  }} 
                  onLoad={(e) => handleImageLoad(bannerKey, e)}
                  onError={(e) => {
                    if (rawUrl && typeof rawUrl === 'string' && rawUrl.startsWith('/uploads/')) {
                      const fallback = `http://localhost:5000${rawUrl}`;
                      if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                    }
                  }}
                />
              )}

              {hasText && (
                <>
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to right, rgba(28, 25, 23, 0.6) 0%, rgba(28, 25, 23, 0.2) 50%, rgba(0, 0, 0, 0) 100%)',
                    zIndex: 1
                  }} />
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 2,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 3rem'
                  }}>
                    <div style={{ maxWidth: '650px', color: '#FFFFFF' }}>
                      {bTitle && <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 3.2rem)', fontWeight: 700, marginBottom: '0.75rem', color: '#FFFFFF' }}>{bTitle}</h1>}
                      {bSub && <p style={{ fontSize: 'clamp(0.85rem, 1.5vw, 1.15rem)', marginBottom: '1.25rem', color: '#E7E5E4' }}>{bSub}</p>}
                      {bBtn && bannerLink && (
                        <Link to={bannerLink} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1.25rem', backgroundColor: '#C5A059', color: '#1C1917', fontWeight: 700, borderRadius: '4px', textDecoration: 'none' }}>
                          {bBtn} <ArrowRight size={16} />
                        </Link>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          );
        })
      ) : isLoading ? (
        <div style={{ color: '#C5A059', fontSize: '0.9rem', fontWeight: 600, padding: '2rem' }}>Loading Hero Banner...</div>
      ) : null}

      {/* Carousel Slider Controls (Left / Right Arrows & Dot Indicators) */}
      {heroBanners && heroBanners.length > 1 && (
        <>
          <button
            onClick={() => setCurrentSlideIndex(prev => (prev - 1 + heroBanners.length) % heroBanners.length)}
            style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 10,
              backgroundColor: 'rgba(28, 25, 23, 0.5)',
              color: '#FFFFFF',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            aria-label="Previous Slide"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={() => setCurrentSlideIndex(prev => (prev + 1) % heroBanners.length)}
            style={{
              position: 'absolute',
              right: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 10,
              backgroundColor: 'rgba(28, 25, 23, 0.5)',
              color: '#FFFFFF',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            aria-label="Next Slide"
          >
            <ChevronRight size={22} />
          </button>

          {/* Slide Indicators / Dots */}
          <div style={{
            position: 'absolute',
            bottom: '1rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10,
            display: 'flex',
            gap: '0.5rem',
            alignItems: 'center'
          }}>
            {heroBanners.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlideIndex(idx)}
                style={{
                  width: idx === (currentSlideIndex % heroBanners.length) ? '24px' : '8px',
                  height: '8px',
                  borderRadius: '4px',
                  backgroundColor: idx === (currentSlideIndex % heroBanners.length) ? '#C5A059' : 'rgba(255, 255, 255, 0.5)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};
