// pages/Home.js

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import BannerCarousel from "@/components/layouts/Home/BannerCarousel";
import FeaturedEventsCarousel from "@/components/layouts/Home/FeaturedEventsCarousel";
import AllEvents from "@/components/layouts/Home/AllEvents";

// <<< THÊM 2 IMPORT NÀY >>>
import { Navigate } from "react-router-dom";
import { useAuth } from "./Auth/AuthContext.jsx"; // Đảm bảo đường dẫn này đúng

function Home() {
  // <<< THÊM 5 DÒNG CODE KIỂM TRA NÀY >>>
  const { isLoggedIn, user } = useAuth();
  // Nếu đã đăng nhập VÀ bị bắt buộc đổi mật khẩu
  if (isLoggedIn && user && user.must_change_password) {
    // Lập tức chuyển hướng đến trang đổi mật khẩu
    return <Navigate to="/change-password" replace />;
  }

  // --- Code JSX của bạn giữ nguyên ---
  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Banner theo database */}
      <div className="w-full px-4 md:px-6 py-4 md:py-6 max-w-7xl mx-auto">
        <BannerCarousel />
      </div>

      <div className="w-full px-4 md:px-6 py-4 md:py-6 max-w-7xl mx-auto">
        <FeaturedEventsCarousel />
      </div>

      {/* Tất cả sự kiện */}
      <div className="w-full px-4 md:px-6 py-4 md:py-6 max-w-7xl mx-auto">
        <AllEvents />
      </div>
    </div>
  );
}

export default Home;