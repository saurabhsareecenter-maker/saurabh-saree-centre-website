import React from 'react';
import { X, Ruler } from 'lucide-react';

export const SizeGuideModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 1300 }}>
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '650px',
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-lg)',
          padding: '2rem',
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto',
          animation: 'slideUp 0.3s ease'
        }}
      >
        <button 
          onClick={onClose}
          style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <X size={22} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <Ruler size={24} style={{ color: 'var(--color-brand-primary)' }} />
          <div>
            <h3 className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 600 }}>Women's Ethnic Size Guide</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>All measurements are in inches. Body measurements standard for India.</p>
          </div>
        </div>

        {/* Size Chart Table */}
        <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'center' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--color-bg-primary)', borderBottom: '2px solid var(--color-border)' }}>
                <th style={{ padding: '0.75rem', fontWeight: 700 }}>Size</th>
                <th style={{ padding: '0.75rem', fontWeight: 700 }}>Bust (in)</th>
                <th style={{ padding: '0.75rem', fontWeight: 700 }}>Waist (in)</th>
                <th style={{ padding: '0.75rem', fontWeight: 700 }}>Hip (in)</th>
                <th style={{ padding: '0.75rem', fontWeight: 700 }}>Shoulder</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.75rem', fontWeight: 700 }}>XS</td>
                <td style={{ padding: '0.75rem' }}>32 - 34</td>
                <td style={{ padding: '0.75rem' }}>26 - 28</td>
                <td style={{ padding: '0.75rem' }}>36 - 38</td>
                <td style={{ padding: '0.75rem' }}>14.0"</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-primary)' }}>
                <td style={{ padding: '0.75rem', fontWeight: 700 }}>S</td>
                <td style={{ padding: '0.75rem' }}>34 - 36</td>
                <td style={{ padding: '0.75rem' }}>28 - 30</td>
                <td style={{ padding: '0.75rem' }}>38 - 40</td>
                <td style={{ padding: '0.75rem' }}>14.5"</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.75rem', fontWeight: 700 }}>M</td>
                <td style={{ padding: '0.75rem' }}>36 - 38</td>
                <td style={{ padding: '0.75rem' }}>30 - 32</td>
                <td style={{ padding: '0.75rem' }}>40 - 42</td>
                <td style={{ padding: '0.75rem' }}>15.0"</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-primary)' }}>
                <td style={{ padding: '0.75rem', fontWeight: 700 }}>L</td>
                <td style={{ padding: '0.75rem' }}>38 - 40</td>
                <td style={{ padding: '0.75rem' }}>32 - 34</td>
                <td style={{ padding: '0.75rem' }}>42 - 44</td>
                <td style={{ padding: '0.75rem' }}>15.5"</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.75rem', fontWeight: 700 }}>XL</td>
                <td style={{ padding: '0.75rem' }}>40 - 42</td>
                <td style={{ padding: '0.75rem' }}>34 - 36</td>
                <td style={{ padding: '0.75rem' }}>44 - 46</td>
                <td style={{ padding: '0.75rem' }}>16.0"</td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-primary)' }}>
                <td style={{ padding: '0.75rem', fontWeight: 700 }}>XXL</td>
                <td style={{ padding: '0.75rem' }}>42 - 44</td>
                <td style={{ padding: '0.75rem' }}>36 - 38</td>
                <td style={{ padding: '0.75rem' }}>46 - 48</td>
                <td style={{ padding: '0.75rem' }}>16.5"</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ backgroundColor: 'var(--color-bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
          <strong>Measuring Tip:</strong> For sarees, blouse fabric provided unstitched allows customization up to 44" bust size. For Kurtis & Anarkali sets, choose 1 size up if you prefer a relaxed fit.
        </div>
      </div>
    </div>
  );
};
