// components/common/ProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
// Đảm bảo đường dẫn này đúng
import { useAuth } from "../../pages/Auth/AuthContext.jsx";

const resolveRequiredTab = (pathname) => {
  if (!pathname.startsWith("/dashboard")) return null;
  const segments = pathname.replace("/dashboard", "").split("/").filter(Boolean);
  const primary = segments[0] || "";

  if (!primary) {
    return "dashboard";
  }

  const mapping = {
    events: "events",
    banners: "banners",
    notification: "notification",
    volunteers: "volunteers",
    semesters: "semesters",
    users: "users",
    class: "class",
    faculty: "faculty",
    major: "major",
    statistics: "events",
  };

  return mapping[primary] ?? null;
};

const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, user } = useAuth();
  const location = useLocation();
  const allowedTabs = user?.access?.allowed_tabs || [];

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

  const isDashboardRoute = location.pathname.startsWith("/dashboard");

  if (isDashboardRoute) {
    if (!user?.access) {
      return (
        <div className="flex items-center justify-center h-full text-sm text-gray-500">
          Đang tải quyền truy cập...
        </div>
      );
    }

    const requiredTab = resolveRequiredTab(location.pathname);
    if (requiredTab && !allowedTabs.includes(requiredTab)) {
      return <Navigate to="/" replace state={{ denied: requiredTab }} />;
    }
  }

  // 3c. (Giờ là 3b) Cho phép truy cập bình thường
  return children;
};

export default ProtectedRoute;