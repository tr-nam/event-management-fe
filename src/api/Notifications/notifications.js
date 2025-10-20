import axios from "axios";
import { toast } from "react-hot-toast";

const API_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// -------------------- INTERCEPTORS --------------------

// Gắn token vào mọi request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Xử lý lỗi toàn cục (ví dụ token hết hạn)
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

// -------------------- CRUD --------------------

// ✅ Lấy tất cả thông báo
async function getAllNotifications() {
  const res = await api.get("/notifications/all");
  return res.data;
}

// ✅ Lấy chi tiết 1 thông báo
async function getNotification(id) {
  const res = await api.get(`/notifications/${id}`);
  return res.data;
}

// ✅ Tạo thông báo mới
async function createNotification(data) {
  try {
    const res = await api.post("/notifications", data);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}
// ✅ Cập nhật thông báo
async function updateNotification(id, data) {
  try {
    const res = await api.put(`/notifications/${id}`, data);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// ✅ Xóa thông báo
async function deleteNotification(id) {
  try {
    const res = await api.delete(`/notifications/${id}`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}
// -------------------- IMPORT THÔNG BÁO --------------------
async function importNotifications(formData) {
  try {
    const res = await api.post("/notifications/import", formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return res.data;
  } catch (error) {
    // Xử lý lỗi chi tiết hơn
    if (error.response?.data) {
      return error.response.data;
    }
    return { success: false, message: error.message };
  }
}


// -------------------- HANDLE ERROR --------------------
function handleError(error) {
  if (error.response) {
    const { status, data } = error.response;

    // 422 — Validation lỗi (trả về dạng bạn mong muốn)
    if (status === 422) {
      return {
        success: false,
        message: data?.message || "Dữ liệu không hợp lệ",
        errors: data?.errors || {},
      };
    }

    // Lỗi khác từ server
    return {
      success: false,
      message: data?.message || "Đã xảy ra lỗi máy chủ",
      errors: data?.errors || {},
    };
  }

  // Lỗi kết nối
  return {
    success: false,
    message: "Không thể kết nối đến máy chủ. Kiểm tra lại mạng.",
  };
}

// -------------------- EXPORT --------------------
export default {
  getAllNotifications,
  getNotification,
  createNotification,
  updateNotification,
  deleteNotification,
  importNotifications,
};
