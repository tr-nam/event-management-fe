import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  Clock,
  CheckCircle,
  Bell,
  Zap,
  Settings,
  Shield,
  Home,
} from "lucide-react";
import userNotificationApi from "@/api/Notifications/userNotifications";
import authApi from "@/api/Auth/auth";

// =======================
// Custom Hook quản lý notifications
// =======================
const useUserNotifications = () => {
  const [userId, setUserId] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });
  const [currentPage, setCurrentPage] = useState(1);

  // Lấy thông tin user khi mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await authApi.getProfile();
        if (res.success && res.data.user_id) {
          setUserId(res.data.user_id);
        } else {
          toast.error("Không lấy được thông tin người dùng.");
        }
      } catch {
        toast.error("Lỗi khi tải thông tin người dùng.");
      }
    };
    fetchUser();
  }, []);

  // Fetch notifications
  const fetchNotifications = useCallback(
    async (page = 1) => {
      if (!userId) return;
      setLoading(true);
      try {
        const res = await userNotificationApi.getUserNotifications(userId, page);
        if (res && res.data) {
          setNotifications(res.data);
          setPagination({
            current_page: res.current_page || 1,
            last_page: res.last_page || 1,
            total: res.total || 0,
          });
        }
      } catch {
        toast.error("Không thể tải danh sách thông báo.");
      } finally {
        setLoading(false);
      }
    },
    [userId]
  );

  // Trigger fetch khi userId hoặc trang thay đổi
  useEffect(() => {
    if (userId) fetchNotifications(currentPage);
  }, [userId, currentPage, fetchNotifications]);

  // Đánh dấu tất cả đã đọc
  const handleMarkAllAsRead = async () => {
  if (!userId) return;

  // Nếu tất cả đã đọc rồi thì return
  if (notifications.every((n) => n.user_notifications_is_read)) return;

  try {
    await userNotificationApi.markAllAsRead(userId);

    // Cập nhật local state để tránh fetch lại
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, user_notifications_is_read: true }))
    );

    toast.success("Tất cả thông báo đã được đánh dấu là đã đọc!");

    // Thông báo sự kiện nếu cần
    window.dispatchEvent(new CustomEvent("notification-updated", { detail: 0 }));
  } catch {
    toast.error("Lỗi khi cập nhật trạng thái đọc.");
  }
};

  return {
    notifications,
    loading,
    pagination,
    handlePageChange: setCurrentPage,
    handleMarkAllAsRead,
  };
};

// =======================
// Helper Icon & Color
// =======================
const getTypeVisuals = (type) => {
  switch (type) {
    case "Hệ thống":
    case "general":
    case "system":
      return { icon: Shield, color: "text-indigo-600 bg-indigo-50" };
    case "Sự kiện":
      return { icon: Zap, color: "text-yellow-600 bg-yellow-50" };
    case "Bảo trì":
      return { icon: Settings, color: "text-red-600 bg-red-50" };
    default:
      return { icon: Bell, color: "text-gray-500 bg-gray-50" };
  }
};

// =======================
// Components con
// =======================
const NotificationHeader = ({ onMarkAllAsRead, onGoHome }) => (
  <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
    <div className="flex items-center space-x-2">
      <button
        onClick={onGoHome}
        className="p-2 rounded-full hover:bg-gray-100 transition"
        title="Trang chủ"
      >
        <Home className="text-gray-600" size={24} />
      </button>
      <h1 className="text-3xl font-bold text-gray-800">Thông báo của bạn</h1>
    </div>
    <button
      onClick={onMarkAllAsRead}
      className="flex items-center space-x-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-lg transition"
    >
      <CheckCircle size={16} />
      <span>Đánh dấu tất cả đã đọc</span>
    </button>
  </div>
);

const NotificationItem = ({ item, onClick }) => {
  const type = item.notification?.notifications_type || "general";
  const { icon: Icon, color } = getTypeVisuals(type);
  const isRead = item.user_notifications_is_read;

  return (
    <div
      onClick={onClick}
      className={`flex items-start p-4 rounded-xl border shadow-sm hover:shadow-md hover:scale-[1.01] cursor-pointer transition-transform ${
        isRead ? "bg-white border-gray-200" : "bg-indigo-50 border-indigo-200"
      }`}
    >
      <div className={`p-3 rounded-full ${color}`}>
        <Icon size={22} />
      </div>
      <div className="ml-4 flex-1">
        <h2 className={`font-semibold text-gray-900 text-base ${!isRead ? "text-indigo-700" : ""}`}>
          {item.notification?.notifications_title || "Thông báo hệ thống"}
        </h2>
        <p
          className="text-sm text-gray-600 mt-1 line-clamp-2"
          dangerouslySetInnerHTML={{ __html: item.notification?.notifications_content || "" }}
        />
        <div className="flex flex-wrap items-center text-xs text-gray-400 mt-2 gap-x-3 gap-y-1">
          <span className="flex items-center">
            <Clock size={12} className="inline mr-1" />
            {new Date(item.created_at).toLocaleString()}
          </span>
          <span className={`px-2 py-0.5 rounded-full border text-[10px] ${color} border-current`}>
            {type}
          </span>
          {isRead ? (
            <span className="flex items-center text-green-600">
              <CheckCircle size={12} className="mr-1" /> Đã đọc
            </span>
          ) : (
            <span className="flex items-center text-indigo-600 font-medium">
              <Bell size={12} className="mr-1" /> Mới
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

const NotificationList = ({ notifications, onItemClick }) => {
  const activeNotifications = notifications.filter((n) => n.status !== 3);
  if (activeNotifications.length === 0) return <EmptyState />;

  return (
    <div className="space-y-4">
      {activeNotifications.map((item) => (
        <NotificationItem key={item.user_notification_id} item={item} onClick={() => onItemClick(item)} />
      ))}
    </div>
  );
};

const NotificationPagination = ({ pagination, onPageChange }) => {
  if (pagination.last_page <= 1) return null;
  const { current_page, last_page } = pagination;
  return (
    <div className="flex justify-center items-center mt-8 space-x-3">
      <button
        onClick={() => onPageChange(Math.max(1, current_page - 1))}
        disabled={current_page === 1}
        className="px-3 py-1.5 text-sm border rounded-md bg-white hover:bg-gray-100 disabled:opacity-40 flex items-center space-x-1 transition"
      >
        Trước
      </button>
      <span className="text-sm font-medium text-gray-700">
        Trang {current_page} / {last_page}
      </span>
      <button
        onClick={() => onPageChange(Math.min(last_page, current_page + 1))}
        disabled={current_page === last_page}
        className="px-3 py-1.5 text-sm border rounded-md bg-white hover:bg-gray-100 disabled:opacity-40 flex items-center space-x-1 transition"
      >
        Sau
      </button>
    </div>
  );
};

const EmptyState = () => (
  <div className="text-center py-20">
    <Bell size={64} className="mx-auto text-gray-300 mb-4" />
    <p className="text-lg font-semibold text-gray-600">Không có thông báo nào!</p>
  </div>
);

const LoadingSpinner = () => (
  <div className="flex flex-col justify-center items-center py-20">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    <p className="mt-4 text-lg text-gray-600">Đang tải thông báo...</p>
  </div>
);

// =======================
// Component chính
// =======================
const UserNotifications = () => {
  const navigate = useNavigate();
  const { notifications, loading, pagination, handlePageChange, handleMarkAllAsRead } = useUserNotifications();

  const handleItemClick = (item) => {
    navigate(`/notifications/${item.user_notification_id}`, { state: { item } });
  };

  const handleGoHome = () => navigate("/");

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 font-sans">
      <NotificationHeader onMarkAllAsRead={handleMarkAllAsRead} onGoHome={handleGoHome} />
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <NotificationList notifications={notifications} onItemClick={handleItemClick} />
          <NotificationPagination pagination={pagination} onPageChange={handlePageChange} />
        </>
      )}
    </div>
  );
};

export default UserNotifications;
