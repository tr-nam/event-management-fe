import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../ui/button.jsx";
import { Bell, Search, Zap } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "../../pages/Auth/AuthContext.jsx"; // ✅ import hook

const navItems = [
  { label: "Tìm kiếm", icon: <Search className="w-6 h-6" />, path: "/search" },
  { label: "Cảnh báo", icon: <Zap className="w-6 h-6" />, path: "/alerts" },
  { label: "Thông báo", icon: <Bell className="w-6 h-6" />, path: "/notifications" },
];

const Header = () => {
  const { isLoggedIn, logout } = useAuth(); // ✅ lấy từ context
  const navigate = useNavigate();

  const handleLogout = () => {
    logout(); // xóa token + cập nhật state
    navigate("/"); // điều hướng
  };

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
            <div className="flex items-center space-x-4 sm:space-x-6">
              {navItems.map((item, index) => (
                <Link key={index} to={item.path}>
                  <Button
                    variant="ghost"
                    className="p-0 rounded-full relative"
                    aria-label={item.label}
                  >
                    {item.icon}
                    {item.label === "Cảnh báo" && (
                      <span className="absolute top-1 right-1 block h-2 w-2 rounded-full ring-2 ring-white bg-red-500"></span>
                    )}
                    {item.label === "Thông báo" && (
                      <span className="absolute top-1 right-1 block h-2 w-2 rounded-full ring-2 ring-white bg-yellow-500"></span>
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

                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Tài khoản</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/profile">👤 Thông tin cá nhân</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-red-600 cursor-pointer"
                    onClick={handleLogout}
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
