// pages/Auth/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect, useCallback } from "react";
import authService from "../../api/Auth/auth"; // Đảm bảo đường dẫn đúng

// 1. Tạo Context
const AuthContext = createContext(null);

// 2. Provider Component
export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(authService.isAuthenticated());
  const [user, setUser] = useState(authService.getUser()); // <<< THÊM MỚI

  const syncAccessFromServer = useCallback(async () => {
    if (!authService.isAuthenticated()) return null;
    try {
      const response = await authService.getAccessMap();
      if (response?.success && response?.data) {
        setUser((prev) => {
          const fallbackUser = prev ?? authService.getUser() ?? {};
          const mergedUser = { ...fallbackUser, access: response.data };
          authService.setUser(mergedUser);
          return mergedUser;
        });
        return response.data;
      }
    } catch (error) {
      console.error("Không thể đồng bộ quyền truy cập:", error);
    }
    return null;
  }, []);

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
        const enrichedUser = {
          ...result.user,
          access: result.access ?? result.user.access ?? user?.access ?? null,
        };
        authService.setToken(result.token);
        authService.setUser(enrichedUser); // <<< THÊM MỚI
        setIsLoggedIn(true);
        setUser(enrichedUser); // <<< THÊM MỚI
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

    refreshAccess: syncAccessFromServer,

    getToken: authService.getToken,
    isAuthenticated: authService.isAuthenticated,
  };

  useEffect(() => {
    if (!authService.isAuthenticated()) return undefined;
    syncAccessFromServer();
    const intervalId = setInterval(() => {
      syncAccessFromServer();
    }, 60 * 1000);
    return () => clearInterval(intervalId);
  }, [syncAccessFromServer, isLoggedIn]);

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