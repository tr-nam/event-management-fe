import axios from "axios";

const API_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Gắn token tự động
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// -------------------- USER NOTIFICATIONS --------------------

// Lấy tất cả thông báo của user
async function getUserNotifications(user_id) {
  try {
    const res = await api.get(`/user-notifications/user/${user_id}`);
    return res.data;
  } catch (err) {
    return handleError(err);
  }
}

// Lấy thông báo chưa đọc
async function getUnreadNotifications(user_id) {
  try {
    const res = await api.get(`/user-notifications/user/${user_id}/unread`);
    return res.data;
  } catch (err) {
    return handleError(err);
  }
}

// Đánh dấu 1 thông báo đã đọc
async function markAsRead(userNotificationId) {
  try {
    const res = await api.post(
      `/user-notifications/${userNotificationId}/mark-as-read`
    );
    return res.data;
  } catch (err) {
    return handleError(err);
  }
}

// Đánh dấu tất cả đã đọc
async function markAllAsRead(user_id) {
  try {
    const res = await api.post(
      `/user-notifications/user/${user_id}/mark-all-as-read`
    );
    return res.data;
  } catch (err) {
    return handleError(err);
  }
}

// Đếm số thông báo chưa đọc
async function countUnread(user_id) {
  try {
    const res = await api.get(
      `/user-notifications/user/${user_id}/count-unread`
    );
    return res.data;
  } catch (err) {
    return handleError(err);
  }
}

// -------------------- HANDLE ERROR --------------------
function handleError(err) {
  if (err.response) return err.response.data;
  return { success: false, message: "Không thể kết nối server" };
}

// -------------------- EXPORT --------------------
export default {
  getUserNotifications,
  getUnreadNotifications,
  markAsRead,
  markAllAsRead,
  countUnread,
};
