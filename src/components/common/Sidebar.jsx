import {
  Building2,
  Calendar,
  Users,
  Menu,
  X,
  BookOpen,
  LayoutDashboard,
  User,
  Image,
  Bell,
  GraduationCap,
} from "lucide-react";
import React, { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../pages/Auth/AuthContext.jsx";

const menuItems = [
  { id: 0, tab: "dashboard", label: "Dashboard", icon: <LayoutDashboard />, path: "/dashboard" },
  {
    id: 2,
    tab: "users",
    label: "Người dùng",
    icon: <User />,
    path: "/dashboard/users",
  },
  { id: 1, tab: "events", label: "Sự kiện", icon: <Building2 />, path: "/dashboard/events" },
  {
    id: 3,
    tab: "volunteers",
    label: "Tình nguyện viên",
    icon: <Users />,
    path: "/dashboard/volunteers",
  },
  {
    id: 4,
    tab: "banners",
    label: "Banner",
    icon: <Image />,
    path: "/dashboard/banners",
  },
  {
    id: 5,
    tab: "notification",
    label: "Thông báo",
    icon: <Bell />,
    path: "/dashboard/notification",
  },
  {
    id: 6,
    tab: "semesters",
    label: "Học kỳ",
    icon: <Calendar />,
    path: "/dashboard/semesters",
  },
  {
    id: 7,
    tab: "class",
    label: "Lớp học",
    icon: <GraduationCap />,
    path: "/dashboard/class",
  },
  {
    id: 8,
    tab: "faculty",
    label: "Khoa",
    icon: <Building2 />,
    path: "/dashboard/faculty",
  },
  {
    id: 9,
    tab: "major",
    label: "Ngành",
    icon: <BookOpen />,
    path: "/dashboard/major",
  },
];

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const allowedTabs = user?.access?.allowed_tabs || [];
  const visibleItems = menuItems.filter((item) => allowedTabs.includes(item.tab));

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate("/");
  };

  return (
    <>
      {/* Mobile Header - luôn visible, nút 3 gạch trên cùng bên trái */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-3 bg-white border-b shadow-sm">
        <Link to="/" className="flex items-center">
          <img src="/images/logo.png" alt="Logo" className="h-8 w-auto" />
        </Link>
        <button
          onClick={() => setIsOpen(true)}
          className="p-1 ml-2 text-gray-600 hover:text-gray-900"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar overlay for mobile */}
      <div
        className={`fixed inset-0 z-40 bg-black bg-opacity-30 transition-opacity md:hidden ${
          isOpen ? "block" : "hidden"
        }`}
        onClick={() => setIsOpen(false)}
      />

      {/* Sidebar Mobile */}
      <div
        className={`
        fixed top-0 left-0 z-50 h-full w-64 bg-white border-r transform transition-transform duration-300
        md:translate-x-0
        ${isOpen ? "translate-x-0" : "-translate-x-full"} 
      `}
      >
        <div className="flex flex-col h-full">
          {/* Close button mobile */}
          <div className="flex justify-end p-4 border-b md:hidden">
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-600 hover:text-gray-900"
          >
            <X size={24} />
          </button>
          </div>

          <div className="px-4 py-3 border-b flex items-center">
            <Link to="/" className="flex items-center">
              <img src="/images/logo.png" alt="Logo" className="h-10 w-auto" />
            </Link>
          </div>
          <ul className="flex flex-col mt-4">
            {visibleItems.length === 0 && (
              <li className="px-4 py-3 text-sm text-gray-500">Không có quyền truy cập.</li>
            )}
            {visibleItems.map((item) => (
              <li key={item.id} className="mb-1">
                <NavLink
                  to={item.path}
                  end={item.path === "/dashboard"}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 cursor-pointer 
                    ${
                      isActive
                        ? "bg-blue-100 text-blue-600 font-semibold border-r-4 border-blue-600"
                        : "text-gray-600 hover:bg-gray-100 rounded-r-lg"
                    }`
                  }
                  onClick={() => setIsOpen(false)}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-auto px-4 pb-6">
            <button
              onClick={handleLogout}
              className="w-full px-4 py-3 text-left text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-black transition"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 h-full bg-white border-r flex-shrink-0 overflow-y-auto">
        <div className="px-6 py-5 border-b flex items-center">
          <Link to="/" className="flex items-center">
            <img src="/images/logo.png" alt="Logo" className="h-10 w-auto" />
          </Link>
        </div>
        <ul className="flex flex-col mt-4 w-full pb-4">
          {visibleItems.length === 0 && (
            <li className="px-4 py-3 text-sm text-gray-500">Không có quyền truy cập.</li>
          )}
          {visibleItems.map((item) => (
            <li key={item.id} className="mb-1">
              <NavLink
                to={item.path}
                end={item.path === "/dashboard"}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 cursor-pointer 
                  ${
                    isActive
                      ? "bg-blue-100 text-blue-600 font-semibold border-r-4 border-blue-600"
                      : "text-gray-600 hover:bg-gray-100 rounded-r-lg"
                  }`
                }
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mt-auto px-6 pb-6">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-3 text-left text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-black transition"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
