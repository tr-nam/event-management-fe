import axios from "axios";
import { toast } from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL;;

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// -------------------- INTERCEPTORS --------------------

// Gắn token tự động
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Kiểm tra token hết hạn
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

// -------------------- XỬ LÝ LỖI (Helper) --------------------
function handleError(error) {
  if (error.response) {
    const { status, data } = error.response;

    if (status === 422) {
      return {
        success: false,
        message: data?.message || "Dữ liệu không hợp lệ",
        errors: data?.errors || {},
      };
    }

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

// -------------------- ADMIN: QUẢN LÝ VÀ GỬI THÔNG BÁO --------------------

// CRUD
async function getAllNotifications() {
  try {
    const res = await api.get("/notifications/all");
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

// Chức năng đặc biệt
async function importNotifications(formData) {
  try {
    const res = await api.post("/notifications/import", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    if (error.response?.data) return error.response.data;
    return { success: false, message: error.message };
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

// Gửi thông báo (Giao tiếp với UserNotificationController.php)
async function sendNotification(notification_id, user_student_ids = [], role = null) {
  try {
    const res = await api.post("/user-notifications/send", {
      notification_id,
      user_student_ids, 
      role,
    });
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

async function createAndSendNotification(data, user_student_ids = [], role = null) {
  const createRes = await createNotification(data);
  if (createRes.success) {
    const notificationId = createRes.data.notifications_id;
    return await sendNotification(notificationId, user_student_ids, role);
  } else {
    return createRes;
  }
}

async function checkStudentIds(student_ids) {
  try {
    const res = await api.post("/user-notifications/check-students", { student_ids });
    return res.data;
  } catch (err) {
    return handleError(err);
  }
}

// -------------------- EXPORT --------------------
export default {
  // ADMIN: Quản lý thông báo gốc
  getAllNotifications,
  getNotification,
  createNotification,
  updateNotification,
  deleteNotification,
  importNotifications,
  revokeNotification,

  // ADMIN: Gửi thông báo
  sendNotification,
  createAndSendNotification,
  checkStudentIds,
};