// pages/Auth/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from "react";
import authService from "../../api/Auth/auth"; // Đảm bảo đường dẫn đúng

// 1. Tạo Context
const AuthContext = createContext(null);

// 2. Provider Component
export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(authService.isAuthenticated());
  const [user, setUser] = useState(authService.getUser()); // <<< THÊM MỚI

  // 🔄 Đồng bộ trạng thái đăng nhập giữa các tab
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "authToken") {
        const token = e.newValue;
        setIsLoggedIn(!!token);
      }
      
      if (e.key === "authUser") { // <<< THÊM MỚI
        try {
          setUser(e.newValue ? JSON.parse(e.newValue) : null);
        } catch (err) {
          setUser(null);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const authContextValue = {
    isLoggedIn,
    user, // <<< THÊM MỚI

    login: async ({ username, password }) => {
      const result = await authService.login({ username, password });

      if (result?.token && result?.user) { // <<< SỬA ĐỔI
        authService.setToken(result.token);
        authService.setUser(result.user); // <<< THÊM MỚI
        setIsLoggedIn(true);
        setUser(result.user); // <<< THÊM MỚI
      }
      return result;
    },

    logout: () => {
      authService.logout(); // <<< SỬA ĐỔI (Đã bao gồm removeUser)
      setIsLoggedIn(false);
      setUser(null); // <<< THÊM MỚI
    },

    // <<< THÊM MỚI
    markPasswordAsChanged: () => {
      if (user) {
        const updatedUser = { ...user, must_change_password: false };
        authService.setUser(updatedUser);
        setUser(updatedUser);
      }
    },

    getToken: authService.getToken,
    isAuthenticated: authService.isAuthenticated,
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Custom Hook để dễ sử dụng (Không đổi)
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth phải được sử dụng bên trong AuthProvider");
  }
  return context;
};