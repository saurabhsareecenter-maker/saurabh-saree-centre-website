import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { setPageTitle } from '../../utils/formatters';

export const ArtisanStoryPage = () => {
  useEffect(() => {
    setPageTitle("Our Artisan Story — Saurabh Saree Center");
  }, []);

  return (
    <div className="container" style={{ paddingBottom: '6rem' }}>
      <Breadcrumb items={[{ label: 'OUR ARTISAN STORY' }]} />

      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        padding: '3.5rem 2.5rem',
        maxWidth: '850px',
        margin: '0 auto'
      }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-accent-gold)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
          HANDCRAFTED HERITAGE
        </span>
        <h1 className="font-serif" style={{ fontSize: '2.5rem', fontWeight: 600, color: 'var(--color-brand-primary)', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
          Empowering Master Weavers & Artisans
        </h1>

        <div style={{ fontSize: '1rem', color: 'var(--color-text-main)', lineHeight: 1.8, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <p>
            At <strong>Saurabh Saree Center</strong>, we believe that behind every exquisite saree, kurti, and dupatta lies the dedication and artistic mastery of India’s traditional weaving communities.
          </p>

          <h3 className="font-serif" style={{ fontSize: '1.4rem', color: 'var(--color-brand-primary)', marginTop: '1rem' }}>
            Direct Artisan Collaboration
          </h3>
          <p>
            We work directly with artisan clusters in Kanchipuram, Varanasi, Lucknow, and Chanderi. By eliminating unnecessary middlemen, we ensure master weavers receive fair compensation while providing customers authentic handloom garments.
          </p>

          <h3 className="font-serif" style={{ fontSize: '1.4rem', color: 'var(--color-brand-primary)', marginTop: '1rem' }}>
            Intricate Handwork Techniques
          </h3>
          <p>
            From zari brocade weaving on handlooms to delicate Lucknowi Chikankari embroidery and Phulkari needlework, every stitch honors centuries-old Indian artistic traditions.
          </p>

          <div style={{ padding: '1.5rem', backgroundColor: 'var(--color-bg-primary)', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid var(--color-brand-primary)', marginTop: '1rem' }}>
            <p style={{ fontStyle: 'italic', margin: 0, color: 'var(--color-text-muted)' }}>
              "Preserving handloom weaving is not just about craft — it is about keeping India's living cultural soul vibrant for future generations."
            </p>
          </div>
        </div>

        <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
          <Link to="/shop" className="btn btn-primary">
            EXPLORE HANDLOOM SAREES <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
};
