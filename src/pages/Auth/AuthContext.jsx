import React, { createContext, useState, useContext, useEffect } from 'react';
import authService from '../../api/Auth/auth';

// 1. Tạo Context
const AuthContext = createContext(null);

// 2. Provider Component
export const AuthProvider = ({ children }) => {
  // Lấy trạng thái ban đầu từ localStorage
  const [isLoggedIn, setIsLoggedIn] = useState(authService.isAuthenticated());

  // 🔄 Đồng bộ trạng thái đăng nhập giữa các tab
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'authToken') {
        const token = authService.getToken();
        if (!token) {
          // Token bị xóa từ tab khác → đăng xuất tab hiện tại
          setIsLoggedIn(false);
        } else {
          // Token được thêm từ tab khác → đăng nhập tab hiện tại
          setIsLoggedIn(true);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const authContextValue = {
    isLoggedIn,
    setIsLoggedIn,

    login: async ({ username, password }) => {
      const result = await authService.login({ username, password });
      if (result?.token) {
        authService.setToken(result.token);
        setIsLoggedIn(true);
      }
      return result;
    },

    logout: () => {
      authService.removeToken();
      setIsLoggedIn(false);
    },

    getToken: authService.getToken,
    isAuthenticated: authService.isAuthenticated,
    setToken: (token) => {
      authService.setToken(token);
      setIsLoggedIn(true);
    },
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Custom Hook để dễ sử dụng
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider');
  }
  return context;
};
