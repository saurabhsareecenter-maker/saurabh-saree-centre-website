import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ShieldCheck, ArrowRight } from 'lucide-react';
import { setPageTitle } from '../../utils/formatters';

export const AdminLoginPage = () => {
  const [email, setEmail] = useState('admin@vanya.in');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    setPageTitle("Admin Sign In — Saurabh Saree Center Control Panel");
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to authenticate');
      }

      localStorage.setItem('vanya_admin_token', data.token);
      localStorage.setItem('vanya_admin_user', JSON.stringify(data.user));
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#1C1917',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem',
      color: '#FFFFFF'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '420px',
        backgroundColor: '#292524',
        borderRadius: 'var(--radius-md)',
        border: '1px solid rgba(197, 160, 89, 0.3)',
        padding: '2.5rem',
        boxShadow: 'var(--shadow-lg)'
      }}>
        
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            backgroundColor: 'rgba(197, 160, 89, 0.15)',
            color: 'var(--color-accent-gold)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem'
          }}>
            <ShieldCheck size={30} />
          </div>

          <h1 className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            SAURABH SAREE CENTER
          </h1>
          <span style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', color: 'var(--color-accent-gold)', textTransform: 'uppercase' }}>
            Executive Admin Control Center
          </span>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'rgba(211, 47, 47, 0.2)',
            border: '1px solid #D32F2F',
            color: '#FF8A80',
            padding: '0.75rem',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.85rem',
            marginBottom: '1.25rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="input-group">
            <label className="input-label" style={{ color: '#A39D97' }}>Admin Email *</label>
            <input 
              type="email" 
              required
              className="input-field"
              style={{ backgroundColor: '#1C1917', color: '#FFFFFF', borderColor: '#44403C' }}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label" style={{ color: '#A39D97' }}>Password *</label>
            <input 
              type="password" 
              required
              className="input-field"
              style={{ backgroundColor: '#1C1917', color: '#FFFFFF', borderColor: '#44403C' }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn btn-gold btn-block btn-lg" 
            style={{ marginTop: '0.5rem' }}
          >
            {loading ? 'AUTHENTICATING...' : 'ACCESS ADMIN DASHBOARD'} <ArrowRight size={18} />
          </button>
        </form>

        <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '0.75rem', color: '#A39D97', textAlign: 'center' }}>
          Default Demo Credentials:<br />
          Email: <strong style={{ color: '#FFF' }}>admin@vanya.in</strong> | Pass: <strong style={{ color: '#FFF' }}>admin123</strong>
        </div>

      </div>
    </div>
  );
};
