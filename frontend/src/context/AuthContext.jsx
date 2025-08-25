import React, { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const AuthContext = createContext();

export default AuthContext;

export const AuthProvider = ({ children }) => {
  const [authTokens, setAuthTokens] = useState(() =>
    localStorage.getItem('authTokens') ? JSON.parse(localStorage.getItem('authTokens')) : null
  );
  const [user, setUser] = useState(() =>
    localStorage.getItem('authTokens') ? jwtDecode(localStorage.getItem('authTokens')) : null
  );
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const loginUser = async (username, password) => {
    try {
      const response = await api.post('/api/token/', { username, password });
      setAuthTokens(response.data);
      setUser(jwtDecode(response.data.access));
      localStorage.setItem('authTokens', JSON.stringify(response.data));
      // --- THE FIX: Redirect to /dashboard instead of / ---
      navigate('/dashboard');
    } catch (error) {
      console.error('Login failed:', error);
      alert('Login Failed! Please check your username and password.');
    }
  };

  const registerUser = async (username, password) => {
    try {
      await api.post('/api/users/register/', { username, password });
      navigate('/login');
    } catch (error) {
      console.error('Registration failed:', error);
      alert('Registration Failed! That username might already be taken.');
    }
  };
  
  const logoutUser = () => {
    setAuthTokens(null);
    setUser(null);
    localStorage.removeItem('authTokens');
    navigate('/login');
  };

  useEffect(() => {
    if (loading) {
      setLoading(false);
    }
  }, [authTokens, loading]);

  const contextData = {
    user,
    authTokens,
    loginUser,
    registerUser,
    logoutUser,
  };

  return <AuthContext.Provider value={contextData}>{!loading && children}</AuthContext.Provider>;
};