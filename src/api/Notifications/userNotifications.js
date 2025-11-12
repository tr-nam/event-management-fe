import axios from "axios";
import { toast } from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL;;

// Re-use the axios instance setup
const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Interceptors (assuming you copy-paste the setup from notifications.js for consistency)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      toast.error("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại!");
      localStorage.removeItem("authToken");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Xử lý lỗi (Helper)
function handleError(error) {
  if (error.response) {
    const { data } = error.response;
    return {
      success: false,
      message: data?.message || "Đã xảy ra lỗi máy chủ",
      errors: data?.errors || {},
    };
  }
  return {
    success: false,
    message: "Không thể kết nối đến máy chủ. Kiểm tra lại mạng.",
  };
}

// -------------------- USER: THÔNG BÁO CÁ NHÂN --------------------

// Lấy danh sách thông báo của user (Có hỗ trợ phân trang)
async function getUserNotifications(user_id, page = 1) {
  try {
    const res = await api.get(`/user-notifications/user/${user_id}?page=${page}`); 
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}
async function countUnread(user_id) {
  try {
    const res = await api.get(`/user-notifications/user/${user_id}/count-unread`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}
async function getUnreadNotifications(user_id) {
  try {
    const res = await api.get(`/user-notifications/user/${user_id}/unread`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// Đánh dấu 1 thông báo đã đọc
async function markAsRead(userNotificationId) {
  try {
    const res = await api.patch(`/user-notifications/${userNotificationId}/read`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// Đánh dấu tất cả là đã đọc
async function markAllAsRead(user_id) {
  try {
    const res = await api.patch(`/user-notifications/user/${user_id}/read-all`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}
async function deleteUserNotification(id) {
  try {
    // Giả định đường dẫn API của bạn là: DELETE /api/user-notifications/{id}
    const res = await api.delete(`/user-notifications/${id}`);
    return res.data; 
  } catch (err) {
    // Ném lỗi ra để component có thể bắt
    toast.error(err.response?.data?.message || "Lỗi khi xóa thông báo");
    throw err; 
  }
}




// -------------------- EXPORT --------------------
export default {
  getUserNotifications,
  getUnreadNotifications,
  markAsRead,
  markAllAsRead,
 countUnread,
};