import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button.jsx";

import {
  Bell,
  Search,
  QrCode,
  CalendarDays,
  User,
  ClipboardList,
  Award,
  LogOut,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";

import { useAuth } from "../../pages/Auth/AuthContext.jsx";
import userNotificationApi from "@/api/Notifications/userNotifications";
import authApi from "@/api/Auth/auth";

const NOTIFICATION_REFRESH_INTERVAL = 60000; // 60 giây

const navItems = [
  { label: "Tìm kiếm", icon: <Search className="w-6 h-6" />, path: "/search" },
  { label: "Lịch sự kiện", icon: <CalendarDays className="w-6 h-6" />, path: "/lich" },
  { label: "Thông báo", icon: <Bell className="w-6 h-6" />, path: "/notifications" },
];

const Header = () => {
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);
  const [userData, setUserData] = useState(null);

  // 🔹 Lấy profile + số thông báo chưa đọc
  useEffect(() => {
    let intervalId;

    const fetchProfileAndNotifications = async () => {
      if (!isLoggedIn) {
        setUserData(null);
        setUnreadCount(0);
        return;
      }

      try {
        const profileRes = await authApi.getProfile();
        if (profileRes.success) {
          const user = profileRes.data;
          setUserData(user);

          // Lấy số thông báo chưa đọc lần đầu
          const countRes = await userNotificationApi.countUnread(user.user_id);
          setUnreadCount(countRes.count || 0);

          // Polling định kỳ
          intervalId = setInterval(async () => {
            const cRes = await userNotificationApi.countUnread(user.user_id);
            setUnreadCount(cRes.count || 0);
          }, NOTIFICATION_REFRESH_INTERVAL);
        }
      } catch (error) {
        console.error("Lỗi khi lấy profile hoặc thông báo:", error);
      }
    };

    fetchProfileAndNotifications();

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isLoggedIn]);

  // 🔹 Lắng nghe sự kiện cập nhật thông báo
  useEffect(() => {
    const refreshUnread = async () => {
      if (!userData?.user_id) return;
      try {
        const res = await userNotificationApi.countUnread(userData.user_id);
        setUnreadCount(res.count || 0);
      } catch (e) {
        console.error("Không thể cập nhật badge thông báo", e);
      }
    };

    window.addEventListener("notification-updated", refreshUnread);
    return () => window.removeEventListener("notification-updated", refreshUnread);
  }, [userData]);

  const handleLogout = () => {
    logout();
    setUnreadCount(0);
    setUserData(null);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          {/* Logo + Mã điểm danh */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center space-x-2">
              <img src="/images/logo.png" alt="Logo" className="h-8 sm:h-10 w-auto" />
            </Link>
            {isLoggedIn && (
              <Link
                to="/profile/registered-events"
                className="hidden md:flex items-center gap-2 text-gray-600 hover:text-blue-600 font-medium transition-colors"
              >
                <QrCode className="w-5 h-5" />
                <span>Mã điểm danh</span>
              </Link>
            )}
          </div>

          {/* Menu bên phải */}
          {isLoggedIn ? (
            <div className="flex items-center space-x-2 sm:space-x-4">
              {navItems.map((item, index) => (
                <Link key={index} to={item.path}>
                  <Button
                    variant="ghost"
                    className="p-2 rounded-full relative text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                    aria-label={item.label}
                  >
                    {item.icon}
                    {item.label === "Thông báo" && unreadCount > 0 && (
                      <span className="absolute top-0 right-0 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-[10px] items-center justify-center font-bold">
                          {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                      </span>
                    )}
                  </Button>
                </Link>
              ))}

              {/* Avatar Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center focus:outline-none rounded-full p-0">
                    <img
                      className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover border-2 border-gray-300 hover:border-blue-400 transition"
                      src={userData?.avatar_url || "https://placehold.co/100x100/A3A3A3/FFFFFF?text=AVT"}
                      alt="Ảnh đại diện"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://placehold.co/100x100/A3A3A3/FFFFFF?text=AVT";
                      }}
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Tài khoản</DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  <DropdownMenuItem asChild>
                    <Link to="/profile/account" className="flex items-center gap-2 w-full cursor-pointer">
                      <User className="w-4 h-4" />
                      <span>Thông tin cá nhân</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile/registered-events" className="flex items-center gap-2 w-full cursor-pointer">
                      <ClipboardList className="w-4 h-4" />
                      <span>Sự kiện đã đăng ký</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile/rewards" className="flex items-center gap-2 w-full cursor-pointer">
                      <Award className="w-4 h-4" />
                      <span>Điểm thưởng & Quà</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="flex items-center gap-2 text-red-600 cursor-pointer w-full focus:bg-red-50 focus:text-red-700"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Đăng xuất</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Button variant="ghost" className="text-gray-600 hover:text-blue-600 p-2 rounded-full" aria-label="Tìm kiếm">
                <Search size={20} />
              </Button>
              <Link
                to="/login"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition"
              >
                Đăng nhập
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
