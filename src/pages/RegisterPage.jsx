import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { setPageTitle } from '../utils/formatters';
import { customerAuthService } from '../services/api';

export const RegisterPage = () => {
  const { loginUser } = useShop();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setPageTitle("Register — Saurabh Saree Center");
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await customerAuthService.register({ name, email, password, phone });
      loginUser(res.user, res.token);
      navigate('/account');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '4rem 1.5rem 6rem', display: 'flex', justifyContent: 'center' }}>
      <div style={{
        width: '100%',
        maxWidth: '460px',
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
            Create Your Account
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            Join Saurabh Saree Center for order tracking & exclusive rewards
          </p>
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(211, 47, 47, 0.1)', border: '1px solid #D32F2F', color: '#D32F2F', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1.25rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="input-group">
            <label className="input-label">Full Name *</label>
            <input 
              type="text" 
              required
              className="input-field" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ananya Sharma"
            />
          </div>

          <div className="input-group">
            <label className="input-label">Email Address *</label>
            <input 
              type="email" 
              required
              className="input-field" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ananya@example.com"
            />
          </div>

          <div className="input-group">
            <label className="input-label">Mobile Phone Number *</label>
            <input 
              type="tel" 
              required
              className="input-field" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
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

          <div className="input-group">
            <label className="input-label">Confirm Password *</label>
            <input 
              type="password" 
              required
              className="input-field" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-block btn-lg" style={{ marginTop: '0.5rem' }}>
            {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'} <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ textAlign: 'center', margin: '1.5rem 0', position: 'relative' }}>
          <hr style={{ borderColor: 'var(--color-border)' }} />
          <span style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', backgroundColor: '#FFF', padding: '0 0.75rem', fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
            OR
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button onClick={() => navigate('/shop')} className="btn btn-outline-gold btn-block">
            CONTINUE AS GUEST
          </button>

          <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--color-brand-primary)', fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
          </div>
        </div>

      </div>
    </div>
  );
};
