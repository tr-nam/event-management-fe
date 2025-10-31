// pages/Home.js
import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import BannerCarousel from "@/components/layouts/Home/BannerCarousel";
import FeaturedEventsCarousel from "@/components/layouts/Home/FeaturedEventsCarousel";
import AllEvents from "@/components/layouts/Home/AllEvents";
import { useAuth } from "./Auth/AuthContext.jsx";

function Home() {
  const { isLoggedIn, user, logout } = useAuth(); // nhớ thêm hàm logout từ context

  // Nếu user bị bắt đổi mật khẩu
  if (isLoggedIn && user && user.must_change_password) {
    // 👉 Tự động đăng xuất và chuyển về trang chủ chưa đăng nhập
    logout();
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="w-full px-4 md:px-6 py-4 md:py-6 max-w-7xl mx-auto">
        <BannerCarousel />
      </div>

      <div className="w-full px-4 md:px-6 py-4 md:py-6 max-w-7xl mx-auto">
        <FeaturedEventsCarousel />
      </div>

      <div className="w-full px-4 md:px-6 py-4 md:py-6 max-w-7xl mx-auto">
        <AllEvents />
      </div>
    </div>
  );
}

export default Home;
