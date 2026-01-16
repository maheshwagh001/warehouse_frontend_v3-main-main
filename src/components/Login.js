import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import './Login.css';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    const checkAuth = () => {
      const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
      const warehouseId = localStorage.getItem('warehouseId');
      
      console.log('Login page - Auth check:', { isAuthenticated, warehouseId });
      
      if (isAuthenticated && warehouseId) {
        console.log('Already authenticated, redirecting to dashboard');
        // Use replace to avoid back button issues
        window.location.replace('/dashboard');
      }
    };
    
    // Small delay to ensure localStorage is read correctly
    const timer = setTimeout(checkAuth, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.login(username, password);
      console.log('Login API response:', response);
      console.log('Response type:', typeof response);
      console.log('Response.success:', response?.success);
      console.log('Response.success type:', typeof response?.success);
      
      // Check if response has success property (handling both boolean true and string "true")
      const isSuccess = response && (
        response.success === true || 
        response.success === 'true' ||
        response.success === 'success'
      );
      
      console.log('Is success?', isSuccess);
      
      if (isSuccess) {
        // Store warehouse info and token in localStorage
        const warehouseId = response.warehouseId || '';
        const username = response.username || '';
        const token = response.token || '';
        
        console.log('Saving to localStorage:', { warehouseId, username, token: token ? 'present' : 'missing' });
        
        // Store authentication data including JWT token
        localStorage.setItem('warehouseId', warehouseId);
        localStorage.setItem('username', username);
        localStorage.setItem('isAuthenticated', 'true');
        if (token) {
          localStorage.setItem('jwtToken', token);
        }
        
        // Verify it was saved
        const savedAuth = localStorage.getItem('isAuthenticated');
        const savedWarehouse = localStorage.getItem('warehouseId');
        const savedToken = localStorage.getItem('jwtToken');
        console.log('Login successful - Auth saved:', { savedAuth, savedWarehouse, token: savedToken ? 'present' : 'missing' });
        
        // Navigate to dashboard
        navigate('/dashboard', { replace: true });
      } else {
        const errorMsg = response?.message || 'Login failed. Please check your credentials.';
        setError(errorMsg);
        console.error('Login failed - response:', response);
      }
    } catch (err) {
      // Handle error from improved API service
      if (err.message) {
        setError(err.message);
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('An error occurred during login. Please check console for details.');
      }
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* Header */}
      <header className="login-header">
        <div className="header-left">
          <h1 className="app-title">BlueWall Drugs - Logistics and Warehouse Management</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="login-main">
        <div className="login-card">
          <form onSubmit={handleSubmit} className="login-form">
            {/* Username/Email Input */}
            <div className="input-group">
              <svg className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              <input
                type="text"
                placeholder="Enter your username or email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="login-input"
              />
            </div>

            {/* Password Input */}
            <div className="input-group">
              <svg className="input-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="login-input"
              />
            </div>

            {/* Error Message */}
            {error && <div className="error-message">{error}</div>}

            {/* Login Button */}
            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>


            {/* Info Text */}
            <p className="login-info">You are logging in as: Logistics & Warehouse Manager</p>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="login-footer">
        <span className="footer-text">© 2026 BlueWall Drugs. All rights reserved.</span>
      </footer>
    </div>
  );
}

export default Login;
