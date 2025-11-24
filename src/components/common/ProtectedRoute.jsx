// components/common/ProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
// Đảm bảo đường dẫn này đúng
import { useAuth } from "../../pages/Auth/AuthContext.jsx"; 

const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, user } = useAuth();
  const location = useLocation();

  // 1. CHƯA ĐĂNG NHẬP
  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. ĐÃ ĐĂNG NHẬP, NHƯNG BẮT BUỘC ĐỔI MẬT KHẨU
  if (user && user.must_change_password) {
    // 2a. Nếu họ đang ở đúng trang đổi mật khẩu -> Cho phép ở lại
    if (location.pathname === "/change-password") {
      return children; // Render <ChangePassword />
    }
    // 2b. Nếu họ cố tình đi trang khác -> Bắt quay lại
    return <Navigate to="/change-password" replace />;
  }

  // 3. ĐÃ ĐĂNG NHẬP, VÀ ĐÃ ĐỔI MẬT KHẨU XONG
  // 3a. Nếu họ cố vào lại /login
  if (location.pathname === "/login") {
    return <Navigate to="/" replace />;
  }

  /* <<< LỖI ĐÃ ĐƯỢC XÓA BỎ TẠI ĐÂY >>>
    Tôi đã xóa logic (3b) chặn người dùng bình thường 
    vào lại trang /change-password.
  */

  // 3c. (Giờ là 3b) Cho phép truy cập bình thường
  return children;
};

export default ProtectedRoute;