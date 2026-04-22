import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../Auth.css'; // Importing the premium CSS
import { setAuthenticated } from '../auth/authStorage';
import { buildApiUrl } from '../../config/api';

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const { name, email, phone, password } = formData;

  const handleOnChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    // Client-side validation: Password strength
    if (password.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters long' });
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(buildApiUrl("/signup"), {
        ...formData,
      }, { withCredentials: true });

      const { success, message: resMessage } = response.data;
      if (success) {
        setAuthenticated();
        setMessage({ type: 'success', text: resMessage });
        setTimeout(() => {
          navigate("/");
        }, 1000);
      } else {
        setMessage({ type: 'error', text: resMessage });
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Something went wrong!' 
      });
    }
    setLoading(false);
    
    // reset form fields
    setFormData({
      ...formData,
      password: "",
    });
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join us to start your trading journey</p>
        
        {message.text && (
          <div className={`auth-message ${message.type}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="auth-form-group">
            <label className="auth-label" htmlFor="name">Full Name</label>
            <input
              type="text"
              name="name"
              id="name"
              value={name}
              placeholder="Enter your full name"
              onChange={handleOnChange}
              className="auth-input"
              required
            />
          </div>
          
          <div className="auth-form-group">
            <label className="auth-label" htmlFor="email">Email</label>
            <input
              type="email"
              name="email"
              id="email"
              value={email}
              placeholder="Enter your email"
              onChange={handleOnChange}
              className="auth-input"
              required
            />
          </div>

          <div className="auth-form-group">
            <label className="auth-label" htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              name="phone"
              id="phone"
              value={phone}
              placeholder="Enter your phone number"
              onChange={handleOnChange}
              className="auth-input"
              required
            />
          </div>
          
          <div className="auth-form-group">
            <label className="auth-label" htmlFor="password">Password</label>
            <input
              type="password"
              name="password"
              id="password"
              value={password}
              placeholder="Create a strong password"
              onChange={handleOnChange}
              className="auth-input"
              required
            />
          </div>
          
          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login" className="auth-link">Login here</Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;
