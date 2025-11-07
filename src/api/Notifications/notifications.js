import axios from "axios";
import { toast } from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// -------------------- INTERCEPTORS --------------------

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.href.includes("/login")) {
      toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!", { id: "session-expired" });
      localStorage.removeItem("authToken");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// -------------------- HELPER: Xử lý lỗi --------------------
function handleError(error) {
  if (error.response) {
    const { status, data } = error.response;
    // Bỏ qua lỗi 401 đã được interceptor xử lý
    if (status === 401) return Promise.reject(error); 
    
    return {
      success: false,
      message: data?.message || `Lỗi ${status}`,
      errors: data?.errors || {},
    };
  }
  return { success: false, message: "Không thể kết nối đến máy chủ." };
}

// -------------------- API FUNCTIONS --------------------

/**
 * 🔹 Lấy danh sách thông báo (có phân trang + filter)
 * @param {object} params - Gộp tất cả tham số vào 1 object
 * Ví dụ: { page: 1, limit: 5, searchTerm: 'abc', type: 'Sự kiện', status: 'Đã duyệt' }
 */
async function getNotifications(params) {
  try {
    const res = await api.get("/notifications", { params }); 
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

async function getNotification(id) {
  try {
    const res = await api.get(`/notifications/${id}`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

async function createNotification(data) {
  try {
    const res = await api.post("/notifications", data);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

async function updateNotification(id, data) {
  try {
    const res = await api.put(`/notifications/${id}`, data);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

async function deleteNotification(id) {
  try {
    const res = await api.delete(`/notifications/${id}`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// Các hàm khác mà component đang dùng
async function importNotifications(formData) {
  try {
    const res = await api.post("/notifications/import", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

async function revokeNotification(id) {
  try {
    const res = await api.post(`/notifications/${id}/revoke`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

async function sendNotification(notification_id, user_student_ids = []) {
  try {
    const res = await api.post("/user-notifications/send", {
      notification_id,
      user_student_ids,
    });
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

async function checkStudentIds(studentIds = []) {
  try {
    const res = await api.post("/user-notifications/check-students", {
      student_ids: studentIds,
    });
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}


// -------------------- EXPORT --------------------
export default {
  // ⭐️ Đổi tên hàm chính
  getNotifications, 
  getNotification,
  createNotification,
  updateNotification,
  deleteNotification,
  // ⭐️ Bổ sung các hàm component cần
  importNotifications,
  revokeNotification,
  sendNotification,
  checkStudentIds,
};