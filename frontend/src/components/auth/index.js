import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './auth.css';

export default function Auth() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [isLoginView, setIsLoginView] = useState(true);
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const toggleAuthView = () => {
    setIsLoginView(!isLoginView);
    setError('');
    setForm({ username: '', email: '', password: '', confirmPassword: '' });
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm(prev => ({ ...prev, [id]: value }));
  };

  const validateForm = () => {
    if (!form.username.trim() || !form.password.trim()) throw new Error('Username and password are required');
    if (!isLoginView) {
      if (!form.email.trim()) throw new Error('Email is required');
      if (form.password !== form.confirmPassword) throw new Error("Passwords don't match");
      if (form.password.length < 6) throw new Error('Password must be at least 6 characters');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      validateForm();

      if (isLoginView) {
        // Login using AuthContext
        await login({
          name: form.username,
          email: form.email,
          role: 'ADMIN', // مثال: ADMIN / MEMBER
          permissions: { canCreate: true, canViewAllProjects: true } // حسب role
        });
        navigate('/dashboard');
      } else {
        alert('Registration successful! Please log in.');
        setIsLoginView(true);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>
          ARSII Sfax Project Management<br/>
          <span style={{ fontSize: '0.9em', fontWeight: '500', color: '#6b7280' }}>
            {isLoginView ? 'Login' : 'Create Account'}
          </span>
        </h2>

        {location.state?.registrationSuccess && (
          <div className="auth-success">Registration successful! Please log in.</div>
        )}

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="auth-form-group">
            <label htmlFor="username">Username</label>
            <input id="username" type="text" value={form.username} onChange={handleChange} required minLength={3} />
          </div>

          {!isLoginView && (
            <div className="auth-form-group">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={form.email} onChange={handleChange} required />
            </div>
          )}

          <div className="auth-form-group">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={form.password} onChange={handleChange} required minLength={6} />
          </div>

          {!isLoginView && (
            <div className="auth-form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input id="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} required minLength={6} />
            </div>
          )}

          <button type="submit" className="auth-button" disabled={isLoading}>
            {isLoading ? 'Processing...' : isLoginView ? 'Login' : 'Register'}
          </button>

          <div className="auth-toggle">
            {isLoginView ? "Don't have an account? " : "Already have an account? "}
            <button type="button" onClick={toggleAuthView} className="auth-toggle-btn">
              {isLoginView ? 'Register' : 'Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
