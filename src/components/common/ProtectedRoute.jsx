import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../pages/Auth/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth();

  // Nếu chưa đăng nhập → về login
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
