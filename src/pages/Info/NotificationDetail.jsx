import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { ChevronLeft, Clock, Bell, Zap, Settings, Shield } from "lucide-react";
import userNotificationApi from "@/api/Notifications/userNotifications";
import { useAuth } from "../../pages/Auth/AuthContext.jsx";

// 🎨 Icon & màu sắc cho từng loại thông báo
const getTypeVisuals = (type) => {
  switch (type) {
    case "Hệ thống":
    case "general":
    case "system":
      return { icon: Shield, color: "text-indigo-600", bg: "bg-indigo-50" };
    case "Sự kiện":
      return { icon: Zap, color: "text-yellow-600", bg: "bg-yellow-50" };
    case "Bảo trì":
      return { icon: Settings, color: "text-red-600", bg: "bg-red-50" };
    default:
      return { icon: Bell, color: "text-gray-600", bg: "bg-gray-50" };
  }
};

const NotificationDetail = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth(); // Lấy user_id
  const item = state?.item;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!item) {
      toast.error("Không tìm thấy thông báo. Đang điều hướng về danh sách.");
      navigate("/notifications", { replace: true });
      return;
    }

    const markRead = async () => {
      try {
        if (item.user_notification_id) {
          await userNotificationApi.markAsRead(item.user_notification_id);
          // Cập nhật badge realtime bằng cách gọi lại countUnread
          if (user?.user_id) {
            const countRes = await userNotificationApi.countUnread(
              user.user_id
            );
            if (countRes?.count !== undefined) {
              window.dispatchEvent(
                new CustomEvent("notification-updated", {
                  detail: countRes.count,
                })
              );
            }
          }
        }
      } catch (err) {
        console.error("Lỗi đánh dấu thông báo đã đọc:", err);
      } finally {
        setLoading(false);
      }
    };

    markRead();
  }, [item, navigate, user]);

  if (!item || loading) return null;

  const type = item.notification?.notifications_type || "general";
  const { icon: Icon, color, bg } = getTypeVisuals(type);

  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)] bg-gradient-to-b from-gray-50 to-gray-100 p-4 sm:p-6 md:p-10 font-sans animate-fade-in">
      <div className="w-full max-w-3xl mx-auto flex-1">
        {/* 🔙 Nút quay lại */}
        <button
          onClick={() => navigate("/notifications")}
          className="flex items-center space-x-2 text-sm font-medium text-gray-500 hover:text-indigo-600 transition mb-6"
        >
          <ChevronLeft size={18} />
          <span>Quay lại danh sách</span>
        </button>

        {/* 📨 Thẻ thông báo */}
        <div className="bg-white shadow-xl md:shadow-2xl rounded-2xl overflow-hidden border border-gray-100 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
          {/* Header */}
          <div className="relative p-6 sm:p-8 border-b border-gray-200">
            <div className={`absolute top-0 left-0 w-full h-1 ${bg}`}></div>

            <div className="flex flex-col sm:flex-row sm:items-start sm:space-x-5">
              <div
                className={`p-3 sm:p-4 rounded-full ${bg} ${color} shadow-inner flex items-center justify-center mb-3 sm:mb-0`}
              >
                <Icon size={26} className="flex-shrink-0" />
              </div>

              <div className="flex-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 leading-snug">
                  {item.notification?.notifications_title || "Thông báo"}
                </h1>

                <div className="flex flex-wrap items-center text-sm text-gray-500 gap-2">
                  <span className="flex items-center">
                    <Clock size={14} className="mr-1" />
                    {new Date(item.created_at).toLocaleString()}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-xs font-medium ${color} border-current`}
                  >
                    {type}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Nội dung */}
          <div className="p-6 sm:p-8 bg-white">
            <div
              className="prose prose-indigo max-w-none text-gray-700 prose-headings:font-semibold prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline leading-relaxed"
              dangerouslySetInnerHTML={{
                __html:
                  item.notification?.notifications_content ||
                  "<p>Không có nội dung.</p>",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationDetail;
