import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User, ArrowRight, ShieldCheck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { setPageTitle } from '../utils/formatters';
import { customerAuthService } from '../services/api';

export const LoginPage = () => {
  const { loginUser } = useShop();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setPageTitle("Login — Saurabh Saree Center");
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await customerAuthService.login({ email, password });
      loginUser(res.user, res.token);
      navigate('/account');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = () => {
    navigate('/shop');
  };

  return (
    <div className="container" style={{ padding: '4rem 1.5rem 6rem', display: 'flex', justifyContent: 'center' }}>
      <div style={{
        width: '100%',
        maxWidth: '440px',
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        padding: '2.5rem',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-brand-primary)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Saurabh Saree Center
          </span>
          <h2 className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 500, marginTop: '0.25rem' }}>
            Welcome Back
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            Sign in to access your orders, wishlist & exclusive offers
          </p>
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(211, 47, 47, 0.1)', border: '1px solid #D32F2F', color: '#D32F2F', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1.25rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="input-group">
            <label className="input-label">Email Address / Mobile *</label>
            <input 
              type="text" 
              required
              className="input-field" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Password *</label>
            <input 
              type="password" 
              required
              className="input-field" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                accentColor="var(--color-brand-primary)"
              />
              <span>Remember me</span>
            </label>
            <a href="#forgot" onClick={(e) => { e.preventDefault(); alert("Password reset link sent to your registered email!"); }} style={{ color: 'var(--color-brand-primary)', textDecoration: 'none', fontWeight: 600 }}>
              Forgot Password?
            </a>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-block btn-lg" style={{ marginTop: '0.5rem' }}>
            {loading ? 'SIGNING IN...' : 'SIGN IN'} <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ textAlign: 'center', margin: '1.5rem 0', position: 'relative' }}>
          <hr style={{ borderColor: 'var(--color-border)' }} />
          <span style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', backgroundColor: '#FFF', padding: '0 0.75rem', fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
            OR
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button onClick={handleGuest} className="btn btn-outline-gold btn-block">
            CONTINUE AS GUEST
          </button>

          <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
            New to Saurabh Saree Center? <Link to="/register" style={{ color: 'var(--color-brand-primary)', fontWeight: 700, textDecoration: 'none' }}>Create Account</Link>
          </div>
        </div>

      </div>
    </div>
  );
};
