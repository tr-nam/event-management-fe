import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../ui/button.jsx";
// ✅ THAY ĐỔI 1: CẬP NHẬT ICONS
import { Bell, Search, QrCode, CalendarDays } from "lucide-react"; 
import { Bell, Search, QrCode } from "lucide-react"; // Đã thay Zap = QrCode
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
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

// Constants
const NOTIFICATION_REFRESH_INTERVAL = 60000; // 60 giây

// ✅ THAY ĐỔI 2: CẬP NHẬT DANH SÁCH ICON BÊN PHẢI
const navItems = [
  { label: "Tìm kiếm", icon: <Search className="w-6 h-6" />, path: "/search" },
  { label: "Lịch sự kiện", icon: <CalendarDays className="w-6 h-6" />, path: "/lich" },
  { label: "Thông báo", icon: <Bell className="w-6 h-6" />, path: "/notifications" },
  { label: "Tìm kiếm", icon: <Search className="w-6 h-6" />, path: "/search" },
  { label: "Quét QR", icon: <QrCode className="w-6 h-6" />, path: "/profile/registered-events" }, // Đã cập nhật
  { label: "Thông báo", icon: <Bell className="w-6 h-6" />, path: "/notifications" },
];

const Header = () => {
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  
  const [unreadCount, setUnreadCount] = useState(0);
  // (Giữ nguyên các state và logic fetch data của bạn)
  
  const fetchUnreadCount = async (id) => {
    if (!id) return;
    try {
      const res = await userNotificationApi.countUnread(id);
      if (res?.count !== undefined) {
        setUnreadCount(res.count);
      }
    } catch (error) {
      console.error("Không thể tải số lượng thông báo chưa đọc:", error);
    }
  };
  const [unreadCount, setUnreadCount] = useState(0);
  const [userId, setUserId] = useState(null);

  const fetchUnreadCount = async (id) => {
    if (!id) return;
    try {
      const res = await userNotificationApi.countUnread(id);
      if (res?.count !== undefined) {
        setUnreadCount(res.count);
      }
    } catch (error) {
      console.error("Không thể tải số lượng thông báo chưa đọc:", error);
    }
  };

  useEffect(() => {
    let intervalId;
    const initialize = async () => {
        if (!isLoggedIn) {
            setUnreadCount(0);
            return;
        }
        const profileRes = await authApi.getProfile();
        if (profileRes.success && profileRes.data.user_id) {
            const id = profileRes.data.user_id;
            fetchUnreadCount(id);
            intervalId = setInterval(() => {
                fetchUnreadCount(id);
            }, NOTIFICATION_REFRESH_INTERVAL);
        } else {
            setUnreadCount(0);
        }
    };
    initialize();
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isLoggedIn]);
  useEffect(() => {
    let intervalId;

    const initialize = async () => {
        if (!isLoggedIn) {
            setUserId(null);
            setUnreadCount(0);
            return;
        }

        const profileRes = await authApi.getProfile();
        if (profileRes.success && profileRes.data.user_id) {
            const id = profileRes.data.user_id;
            setUserId(id);
            
            fetchUnreadCount(id);

            intervalId = setInterval(() => {
                fetchUnreadCount(id);
            }, NOTIFICATION_REFRESH_INTERVAL);

        } else {
            setUserId(null);
            setUnreadCount(0);
        }
    };
    
    initialize();

    return () => {
      if (intervalId) clearInterval(intervalId);
    };

  }, [isLoggedIn]);

  const QrCodeleLogout = () => {
    logout();
  const handleLogout = () => {
    logout();
    setUnreadCount(0);
    navigate("/");
  };
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          
          {/* ✅ THAY ĐỔI 3: GỘP LOGO VÀ MÃ ĐIỂM DANH VÀO MỘT KHỐI */}
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center space-x-2 text-2xl sm:text-3xl font-extrabold text-blue-500 tracking-wider"
            >
<img src="/images/logo.png" alt="Logo" className="h-8 sm:h-10 w-auto" />
            </Link>

            {/* Mã điểm danh (chỉ hiện khi đã login) */}
            {isLoggedIn && (
                 <Link
                    to="/profile/registered-events"
                    // Ẩn trên mobile để giao diện không bị vỡ
                    className="hidden md:flex items-center gap-2 text-gray-600 hover:text-blue-600 font-medium transition-colors"
                  >
                    <QrCode className="w-5 h-5" />
                    <span>Mã điểm danh</span>
                 </Link>
            )}
          </div>
  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center space-x-2 text-2xl sm:text-3xl font-extrabold text-blue-500 tracking-wider transition duration-150 hover:text-blue-400"
          >
            <img src="/images/logo.png" alt="Logo" className="h-8 sm:h-10 w-auto" />
          </Link>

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
                          {unreadCount > 9 ? '9+' : unreadCount} 
                        </span>
                      </span>
                    )}
                  </Button>
                </Link>
              ))}
          {/* Menu bên phải */}
          {isLoggedIn ? (
            <div className="flex items-center space-x-4 sm:space-x-6">
              {navItems.map((item, index) => (
                <Link key={index} to={item.path}>
                  <Button
                    variant="ghost"
                    className="p-0 rounded-full relative"
                    aria-label={item.label}
                  >
                    {item.icon}
                    
                    {/* LOGIC HIỂN THỊ BADGE THÔNG BÁO CHƯA ĐỌC */}
                    {item.label === "Thông báo" && unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-[10px] items-center justify-center font-bold">
                                {unreadCount > 9 ? '9+' : unreadCount} 
                            </span>
                      </span>
                    )}
                    
                  </Button>
                </Link>
              ))}

              {/* Avatar Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center focus:outline-none rounded-full p-0"
                  >
                    <img
                      className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover border-2 border-gray-300 hover:border-blue-400 transition"
                      src="https://placehold.co/100x100/A3A3A3/FFFFFF?text=AVT"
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
                    <Link to="/profile/account">👤 Thông tin cá nhân</Link>
</DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile/registered-events">📝 Sự kiện đã đăng ký</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile/rewards">🏆 Điểm thưởng & Quà</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-red-600 cursor-pointer"
                    onClick={QrCodeleLogout}
                  >
                    🚪 Đăng xuất
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            // Chưa đăng nhập
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                className="text-gray-600 hover:text-sky-700 p-2 rounded-full"
              >
                <Search size={20} />
              </Button>
              <Link
                to="/login"
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition"
              >
                Đăng nhập
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
              {/* Avatar Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center focus:outline-none rounded-full p-0"
                    aria-label="Tài khoản người dùng"
                  >
                    <img
                      className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover border-2 border-gray-300 hover:border-blue-400 transition duration-150"
                      src="https://placehold.co/100x100/A3A3A3/FFFFFF?text=AVT"
                      alt="Ảnh đại diện"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://placehold.co/100x100/A3A3A3/FFFFFF?text=AVT";
                      }}
                    />
                  </Button>
                </DropdownMenuTrigger>

                {/* ======================= BẮT ĐẦU THAY ĐỔI ======================= */}
                <DropdownMenuContent align="end" className="w-56"> {/* Tăng độ rộng */}
                  <DropdownMenuLabel>Tài khoản</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  
                  {/* Sửa link này trỏ đến tab 'account' */}
                  <DropdownMenuItem asChild>
                    <Link to="/profile/account">👤 Thông tin cá nhân</Link>
                  </DropdownMenuItem>
                  
                  {/* Thêm link bạn yêu cầu */}
                  <DropdownMenuItem asChild>
                    <Link to="/profile/registered-events">📝 Sự kiện đã đăng ký</Link>
                  </DropdownMenuItem>

                  {/* Thêm link điểm thưởng cho tiện */}
                  <DropdownMenuItem asChild>
                    <Link to="/profile/rewards">🏆 Điểm thưởng & Quà</Link>
                  </DropdownMenuItem>
                  
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-red-600 cursor-pointer"
                    onClick={handleLogout}
                  >
                    🚪 Đăng xuất
                  </DropdownMenuItem>
                </DropdownMenuContent>
                {/* ======================= KẾT THÚC THAY ĐỔI ======================= */}

              </DropdownMenu>
            </div>
          ) : (
            // Chưa đăng nhập
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                className="text-gray-600 hover:text-sky-700 p-2 rounded-full transition duration-150"
                aria-label="Tìm kiếm"
              >
                <Search size={20} />
              </Button>

              <Link
                to="/login"
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg shadow-sm transition duration-150"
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
