// pages/Info/Profile.jsx

import React, { useState, useEffect, useCallback } from "react";
import { Outlet, useNavigate, NavLink, useLocation } from "react-router-dom";
import { User, RefreshCcw, LogOut } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/Auth/auth";

import { useAuth } from "../Auth/AuthContext.jsx"; // Đảm bảo đường dẫn đúng

const tabs = [
  { key: "events-attended", label: "Sự kiện đã diễn ra" },
  { key: "registered-events", label: "Mã điểm danh của tôi" },
  { key: "rewards", label: "Điểm thưởng" },
  { key: "account", label: "Tài khoản của tôi" },
];

const Profile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth(); // Lấy hàm logout từ Context

  const isAccountTabActive = location.pathname.endsWith("/account");

  // ... (Hàm fetchProfile và useEffect giữ nguyên) ...
  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getProfile();
      if (!res?.success) {
        toast.error(res?.message || "Không thể tải thông tin người dùng.");
        return;
      }
      setUserData(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Hàm logout (đã sửa)
  const handleLogout = () => {
    logout();
    toast.success("Đã đăng xuất");
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex justify-center">
      <div className="w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {loading ? (
          <div className="text-center py-20 text-gray-600">
            Đang tải thông tin người dùng...
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex flex-col items-center">
                
                {/* =======================================================
                  >>> SỬA LỖI AVATAR TẠI ĐÂY <<<
                  Thêm logic kiểm tra userData.avatar_url
                ========================================================== */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 mb-4">
                  {userData?.avatar_url ? (
                    <img
                      src={userData.avatar_url}
                      alt="Avatar"
                      className="w-full h-full rounded-full object-cover shadow-md"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-3xl font-semibold">
                      {userData?.full_name?.charAt(0) || "U"}
                    </div>
                  )}
                </div>
                {/* ======================================================= */}

                <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                  {userData?.full_name}
                </h2>
                <p className="text-sm sm:text-base text-gray-500">
                  MSSV: {userData?.student_id || "Không có mã "}
                </p>
              </div>
            </div>

            {/* Tabs (Giữ nguyên) */}
            <div className="relative mb-6">
              <div className="flex overflow-x-auto scrollbar-hide space-x-4 sm:space-x-6 px-2 sm:px-0 snap-x snap-mandatory">
                {tabs.map((tab) => (
                  <NavLink
                    key={tab.key}
                    to={tab.key}
                    className={({ isActive }) =>
                      `flex-shrink-0 px-4 py-2 text-base font-medium snap-center transition-colors duration-150 ${
                        isActive
                          ? "text-blue-600 border-b-2 border-blue-600"
                          : "text-gray-500 hover:text-blue-600"
                      }`
                    }
                  >
                    {tab.label}
                  </NavLink>
                ))}
              </div>
            </div>

            {/* Nội dung trang con (Giữ nguyên) */}
            <div className="min-h-[320px] p-2 sm:p-4">
              <Outlet context={{ userData }} />
            </div>

            {/* Action Bar (Giữ nguyên) */}
            {isAccountTabActive && (
              <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-sm text-gray-600 flex items-center gap-2">
                  <User size={18} className="text-gray-500" />
                  <span>{userData?.email}</span>
                </div>

                <div className="flex flex-wrap justify-center sm:justify-end gap-3">
                  <button
                    onClick={() => navigate("/change-password")}
                    className="flex items-center gap-2 px-4 py-2 rounded-md bg-sky-600 text-white hover:bg-sky-700 transition"
                  >
                    <RefreshCcw size={16} /> Đổi mật khẩu
                  </button>

                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition"
                  >
                    <LogOut size={16} /> Đăng xuất
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;