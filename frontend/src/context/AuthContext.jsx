import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { jwtDecode } from 'jwt-decode';
import { handleApiError, showSuccessToast } from '../utils/errorHandler';

const AuthContext = createContext();

// Axios configuration
axios.defaults.baseURL = 'http://localhost:5001/api';

// Add request interceptor to include token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle token expiration
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Check if user is authenticated on app load
  useEffect(() => {
    const initializeAuth = () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          const decodedToken = jwtDecode(storedToken);
          const currentTime = Date.now() / 1000;

          // Check if token is expired
          if (decodedToken.exp < currentTime) {
            logout();
          } else {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
          }
        } catch (error) {
          console.error('Invalid token:', error);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials, userType) => {
    try {
      setLoading(true);
      const response = await axios.post(`/auth/${userType}/login`, credentials);
      
      const { token: newToken, data } = response.data;
      const userData = data.user;

      // Store token and user data
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setToken(newToken);
      setUser(userData);

      toast.success(`Welcome back, ${userData.name}!`);
      
      // Redirect to appropriate dashboard
      const dashboardPath = `/${userType}/dashboard`;
      window.location.href = dashboardPath;
      
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData, userType) => {
    try {
      setLoading(true);
      const response = await axios.post(`/auth/${userType}/register`, formData);
      
      const { token: newToken, data } = response.data;
      const userData = data.user;

      // Store token and user data
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setToken(newToken);
      setUser(userData);

      toast.success(`Registration successful! Welcome, ${userData.name}!`);
      
      // Redirect to appropriate dashboard
      const dashboardPath = `/${userType}/dashboard`;
      window.location.href = dashboardPath;
      
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 
                     error.response?.data?.errors?.[0]?.message || 
                     'Registration failed';
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    toast.info('You have been logged out');
    window.location.href = '/';
  };

  const updateProfile = async (updateData) => {
    try {
      const userType = user.userType;
      const response = await axios.put(`/auth/profile/${userType}`, updateData);
      
      const updatedUser = { ...user, ...response.data.data.user };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      
      toast.success('Profile updated successfully');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const changePassword = async (passwordData) => {
    try {
      const userType = user.userType;
      await axios.put(`/auth/password/${userType}`, passwordData);
      
      toast.success('Password changed successfully');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Password change failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const isAuthenticated = () => {
    return !!token && !!user;
  };

  const hasRole = (role) => {
    return user?.userType === role;
  };

  const hasAnyRole = (roles) => {
    return roles.includes(user?.userType);
  };

  const contextValue = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    isAuthenticated,
    hasRole,
    hasAnyRole,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;