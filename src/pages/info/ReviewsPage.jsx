import React, { useState, useEffect } from 'react';
import { Star, ShieldCheck, Image as ImageIcon, Video as VideoIcon, Filter, Play, X, ArrowLeft } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { reviewsService } from '../../services/api';
import { setPageTitle } from '../../utils/formatters';

export const ReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filters
  const [selectedFilter, setSelectedFilter] = useState('all'); // all, 5, 4, 3, photo, video

  // Media Lightbox Modal
  const [activeMedia, setActiveMedia] = useState(null); // { type: 'image' | 'video', url: string, name: string }

  const loadReviews = async () => {
    setIsLoading(true);
    let ratingArg;
    let mediaArg;

    if (selectedFilter === '5') ratingArg = 5;
    else if (selectedFilter === '4') ratingArg = 4;
    else if (selectedFilter === '3') ratingArg = 3;
    else if (selectedFilter === 'photo') mediaArg = 'photo';
    else if (selectedFilter === 'video') mediaArg = 'video';

    const data = await reviewsService.getPublicReviews({
      rating: ratingArg,
      media: mediaArg,
      sort: 'newest'
    });

    setReviews(data.reviews || []);
    setTotalCount(data.totalCount || 0);
    setIsLoading(false);
  };

  useEffect(() => {
    setPageTitle("What Our Customers Say — Customer Testimonials & Reviews | Saurabh Saree Center");
    loadReviews();
  }, [selectedFilter]);

  return (
    <div style={{ backgroundColor: 'var(--color-bg-primary)', minHeight: '100vh', paddingBottom: '5rem' }}>
      
      {/* Top Banner */}
      <div style={{
        backgroundColor: '#1C1917',
        color: '#FFFFFF',
        padding: '3.5rem 1rem 3rem',
        textAlign: 'center',
        position: 'relative'
      }}>
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ color: 'var(--color-accent-gold)', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            AUTHENTIC PATRON TESTIMONIALS
          </div>
          <h1 className="font-serif" style={{ fontSize: '2.75rem', fontWeight: 500, color: '#FFFFFF', marginBottom: '0.75rem' }}>
            WHAT OUR CUSTOMERS SAY
          </h1>
          <p style={{ color: '#D6CFC7', fontSize: '1rem', lineHeight: 1.6, maxWidth: '600px', margin: '0 auto' }}>
            Real experiences from customers who shop with Saurabh Saree Centre across India and worldwide.
          </p>
        </div>
      </div>

      <div className="container" style={{ marginTop: '2rem' }}>
        <Breadcrumb items={[{ label: 'Home', path: '/' }, { label: 'Customer Reviews', path: '/reviews' }]} />

        {/* Filter Pills */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.75rem',
          margin: '2rem 0 2.5rem'
        }}>
          {[
            { id: 'all', label: 'All Reviews' },
            { id: '5', label: '5 Stars ⭐⭐⭐⭐⭐' },
            { id: '4', label: '4 Stars ⭐⭐⭐⭐' },
            { id: '3', label: '3 Stars ⭐⭐⭐' },
            { id: 'photo', label: 'With Photos 🖼️' },
            { id: 'video', label: 'With Videos 🎥' }
          ].map(fl => (
            <button
              key={fl.id}
              onClick={() => setSelectedFilter(fl.id)}
              style={{
                padding: '0.6rem 1.25rem',
                borderRadius: '30px',
                border: selectedFilter === fl.id ? '1px solid var(--color-brand-primary)' : '1px solid var(--color-border)',
                backgroundColor: selectedFilter === fl.id ? 'var(--color-brand-primary)' : '#FFFFFF',
                color: selectedFilter === fl.id ? '#FFFFFF' : 'var(--color-text-main)',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: selectedFilter === fl.id ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              {fl.label}
            </button>
          ))}
        </div>

        {/* Reviews Cards Responsive Grid */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>
            Loading customer reviews...
          </div>
        ) : reviews.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '4rem 2rem',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            <h3 className="font-serif" style={{ fontSize: '1.5rem', color: 'var(--color-brand-primary)', marginBottom: '0.5rem' }}>
              No Reviews Match Filter
            </h3>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Try selecting "All Reviews" to view all patron testimonials.
            </p>
            <button onClick={() => setSelectedFilter('all')} className="btn btn-gold">
              VIEW ALL REVIEWS
            </button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.75rem'
          }}>
            {reviews.map(rev => (
              <div 
                key={rev.id} 
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.75rem',
                  border: '1px solid var(--color-border)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                }}
              >
                <div>
                  {/* Rating Stars */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--color-accent-gold)', marginBottom: '1rem' }}>
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} size={16} fill={idx < rev.rating ? "currentColor" : "none"} color="currentColor" />
                    ))}
                  </div>

                  {/* Review Text */}
                  <p style={{
                    fontSize: '0.95rem',
                    lineHeight: 1.65,
                    color: 'var(--color-text-main)',
                    fontStyle: 'italic',
                    marginBottom: '1.25rem'
                  }}>
                    "{rev.reviewText}"
                  </p>

                  {/* Customer Media Attachments (Photos / Videos) */}
                  {(rev.customerPhoto || rev.customerVideo) && (
                    <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
                      {rev.customerPhoto && (
                        <div 
                          onClick={() => setActiveMedia({ type: 'image', url: rev.customerPhoto, name: rev.customerName })}
                          style={{
                            position: 'relative',
                            width: '80px',
                            height: '80px',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            cursor: 'pointer',
                            border: '1px solid var(--color-border)'
                          }}
                        >
                          <img src={rev.customerPhoto} alt="Customer Photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF' }}>
                            <ImageIcon size={18} />
                          </div>
                        </div>
                      )}

                      {rev.customerVideo && (
                        <div 
                          onClick={() => setActiveMedia({ type: 'video', url: rev.customerVideo, name: rev.customerName })}
                          style={{
                            position: 'relative',
                            width: '100px',
                            height: '80px',
                            borderRadius: '8px',
                            overflow: 'hidden',
                            cursor: 'pointer',
                            backgroundColor: '#000',
                            border: '1px solid var(--color-border)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <video src={rev.customerVideo} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} />
                          <div style={{ position: 'absolute', width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'rgba(255,0,0,0.9)', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Play size={16} fill="#FFF" style={{ marginLeft: '2px' }} />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Customer Info Footer */}
                <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <img 
                    src={rev.customerImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100'} 
                    alt={rev.customerName}
                    style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--color-text-main)', fontSize: '0.95rem' }}>
                      {rev.customerName}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      {rev.location ? `${rev.location} • ` : ''}{rev.reviewDate || 'Verified Customer'}
                    </div>
                    {rev.verifiedBuyer && (
                      <span style={{ fontSize: '0.75rem', color: '#2E7D32', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '3px', marginTop: '2px' }}>
                        <ShieldCheck size={14} /> Verified Buyer
                      </span>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Media Modal */}
      {activeMedia && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.85)',
          zIndex: 10000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem'
        }}>
          <div style={{ position: 'relative', maxWidth: '800px', width: '100%', textAlign: 'center' }}>
            <button 
              onClick={() => setActiveMedia(null)}
              style={{
                position: 'absolute',
                top: '-40px',
                right: '0',
                background: 'none',
                border: 'none',
                color: '#FFF',
                cursor: 'pointer'
              }}
            >
              <X size={28} />
            </button>

            {activeMedia.type === 'image' ? (
              <img src={activeMedia.url} alt={activeMedia.name} style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: '8px', boxShadow: '0 8px 30px rgba(0,0,0,0.5)' }} />
            ) : (
              <video src={activeMedia.url} controls autoPlay style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: '8px', boxShadow: '0 8px 30px rgba(0,0,0,0.5)' }} />
            )}
            <div style={{ color: '#FFF', marginTop: '1rem', fontSize: '1rem', fontWeight: 600 }}>
              Photo by {activeMedia.name}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
