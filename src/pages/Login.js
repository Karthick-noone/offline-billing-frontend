// src/pages/Login.js
import React, { useState } from 'react';
import { Store, Lock, User } from 'lucide-react';
import './../assets/css/Login.css';

const Login = ({ navigate, onLogin }) => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    setTimeout(() => {
      // Simple demo validation
      if (formData.username === 'admin' && formData.password === 'admin123') {
        onLogin({ username: formData.username });
      } else {
        setError('Invalid username or password. Try admin/admin123');
      }
      setIsLoading(false);
    }, 500);
  };

  return (
    <>
    
        <button className="back-btn" onClick={ ()=> navigate('home')}>Home</button>
   
    <div className="login-container">
        
      <div className="login-box">
        <div className="login-logo">
          <Store size={48} color="#fff" />
        </div>
        <h1>Pandian Stores</h1>
        <h3>Admin Login</h3>
        <p>Professional billing & inventory system</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Username</label>
            <div className="input-icon">
              <User size={16} />
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="admin"
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className="input-icon">
              <Lock size={16} />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="admin123"
                required
              />
            </div>
          </div>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* <div className="demo-credentials">
          <p>Demo Credentials</p>
          <p>Username: <code>admin</code></p>
          <p>Password: <code>admin123</code></p>
        </div> */}
      </div>
    </div>
     </>
  );
};

export default Login;
