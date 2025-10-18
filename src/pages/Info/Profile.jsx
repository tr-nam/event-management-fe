// src/pages/Info/Profile.jsx
import React, { useState, useEffect, useCallback } from "react";
import { Outlet, useNavigate, NavLink } from "react-router-dom";
import { User, Calendar, LogOut } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/Auth/auth";

const tabs = [
  { key: "events-attended", label: "Sự kiện đã diễn ra" },
  { key: "registered-events", label: "Mã điểm danh của tôi" },
  { key: "rewards", label: "Điểm thưởng" },
  { key: "account", label: "Tài khoản của tôi" },
];

const Profile = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    toast.success("Đã đăng xuất");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto py-8 sm:py-12 px-4">
        {loading ? (
          <div className="text-center py-20 text-gray-600">Đang tải thông tin người dùng...</div>
        ) : (
          <>
            {/* Header */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden text-center p-6 sm:p-8">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full mx-auto mb-4 bg-gray-300 flex items-center justify-center text-gray-500 text-2xl">
                {userData?.full_name?.charAt(0) || "U"}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{userData?.full_name}</h2>
              <p className="text-sm sm:text-base text-gray-500">MSSV: {userData?.student_id || "—"}</p>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-lg mt-6 shadow-md overflow-hidden">
              <div className="flex border-b border-gray-200 overflow-x-auto whitespace-nowrap">
                {tabs.map((tab) => (
                  <NavLink
                    key={tab.key}
                    to={tab.key}
                    className={({ isActive }) =>
                      `flex-shrink-0 px-4 sm:px-6 py-3 font-semibold text-sm sm:text-base transition duration-150 ease-in-out ${
                        isActive ? "border-b-4 border-blue-600 text-blue-600" : "text-gray-500 hover:text-gray-700"
                      }`
                    }
                  >
                    {tab.label}
                  </NavLink>
                ))}
              </div>

              {/* Outlet for nested routes */}
              <div className="min-h-[320px] p-4 sm:p-6">
                <Outlet context={{ userData }} />
              </div>
            </div>

            {/* Action Bar */}
            <div className="mt-6 flex justify-between items-center gap-4">
              <div className="text-sm text-gray-600 flex items-center gap-3">
                <User size={16} /> <span>{userData?.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/profile/registered-events")}
                  className="py-2 px-3 rounded-md bg-sky-600 text-white hover:bg-sky-700 flex items-center gap-2"
                >
                  <Calendar size={16} /> Lịch sử
                </button>

                <button
                  onClick={handleLogout}
                  className="py-2 px-3 rounded-md bg-red-600 text-white hover:bg-red-700 flex items-center gap-2"
                >
                  <LogOut size={16} /> Đăng xuất
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;
