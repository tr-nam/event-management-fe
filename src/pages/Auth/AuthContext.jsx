import React, { createContext, useState, useContext } from 'react';
// Đảm bảo đường dẫn này đúng tới file Auth/auth.js của bạn
import authService from '../../api/Auth/auth'; 

// 1. Tạo Context
const AuthContext = createContext(null);

// 2. Tạo Provider Component
export const AuthProvider = ({ children }) => {
  // Lấy trạng thái ban đầu từ localStorage
  const [isLoggedIn, setIsLoggedIn] = useState(authService.isAuthenticated());

  const authContextValue = {
    isLoggedIn,
    // Hàm này cho phép các component khác cập nhật trạng thái
    setIsLoggedIn, 
    
    // Bọc lại hàm login để nó tự động cập nhật trạng thái khi thành công
    login: async ({ username, password }) => {
        const result = await authService.login({ username, password });
        if (result?.token) {
            authService.setToken(result.token);
            setIsLoggedIn(true); // Cập nhật trạng thái toàn cục
        }
        return result;
    },
    
    // Thêm hàm logout
    logout: () => {
        authService.removeToken();
        setIsLoggedIn(false); // Cập nhật trạng thái toàn cục
    },
    
    // Cung cấp các hàm tiện ích khác
    getToken: authService.getToken,
    isAuthenticated: authService.isAuthenticated,
    // Hàm setToken (dùng cho trường hợp bên ngoài Context muốn lưu token)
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