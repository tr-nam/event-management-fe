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

// -------------------- CRUD --------------------

// Lấy tất cả thông báo
async function getAllNotifications() {
  try {
    const res = await api.get("/notifications/all");
    return res.data;
  } catch (err) {
    return handleError(err);
  }
}

// Lấy chi tiết 1 thông báo
async function getNotification(id) {
  try {
    const res = await api.get(`/notifications/${id}`);
    return res.data;
  } catch (err) {
    return handleError(err);
  }
}

// Tạo thông báo mới
async function createNotification(data) {
  try {
    const res = await api.post("/notifications", data);
    return res.data;
  } catch (err) {
    return handleError(err);
  }
}

// Cập nhật thông báo
async function updateNotification(id, data) {
  try {
    const res = await api.put(`/notifications/${id}`, data);
    return res.data;
  } catch (err) {
    return handleError(err);
  }
}

// Xóa thông báo
async function deleteNotification(id) {
  try {
    const res = await api.delete(`/notifications/${id}`);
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
  getAllNotifications,
  getNotification,
  createNotification,
  updateNotification,
  deleteNotification,
};
