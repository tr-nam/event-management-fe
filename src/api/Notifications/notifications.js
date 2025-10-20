import axios from "axios";
import { toast } from "react-hot-toast";

const API_URL = "http://localhost:8000/api";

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

// -------------------- CRUD THÔNG BÁO --------------------

// Lấy danh sách thông báo
async function getAllNotifications() {
  try {
    const res = await api.get("/notifications/all");
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// Lấy chi tiết thông báo
async function getNotification(id) {
  try {
    const res = await api.get(`/notifications/${id}`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// Tạo thông báo
async function createNotification(data) {
  try {
    const res = await api.post("/notifications", data);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// Cập nhật thông báo
async function updateNotification(id, data) {
  try {
    const res = await api.put(`/notifications/${id}`, data);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// Xóa thông báo
async function deleteNotification(id) {
  try {
    const res = await api.delete(`/notifications/${id}`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// Import thông báo (Excel/CSV)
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

// Thu hồi thông báo (admin)
async function revokeNotification(id) {
  try {
    const res = await api.post(`/notifications/${id}/revoke`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// -------------------- USER NOTIFICATIONS --------------------

// Lấy danh sách thông báo của user
async function getUserNotifications(user_id) {
  try {
    const res = await api.get(`/user-notifications/user/${user_id}`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// Lấy thông báo chưa đọc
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

// Đếm số thông báo chưa đọc
async function countUnread(user_id) {
  try {
    const res = await api.get(`/user-notifications/user/${user_id}/count-unread`);
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// -------------------- GỬI THÔNG BÁO --------------------

// Gửi thông báo cho 1, nhiều user hoặc tất cả
async function sendNotification(notification_id, user_ids = [], send_to_all = false) {
  try {
    const res = await api.post("/user-notifications/send", {
      notification_id,
      user_ids,
      send_to_all,
    });
    return res.data;
  } catch (error) {
    return handleError(error);
  }
}

// Tạo thông báo và gửi ngay (cho nhóm hoặc tất cả)
async function createAndSendNotification(data, user_ids = [], send_to_all = false) {
  const createRes = await createNotification(data);
  if (createRes.success) {
    const notificationId = createRes.data.notifications_id;
    return await sendNotification(notificationId, user_ids, send_to_all);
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

// -------------------- XỬ LÝ LỖI --------------------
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

// -------------------- EXPORT --------------------
export default {
  // CRUD
  getAllNotifications,
  getNotification,
  createNotification,
  updateNotification,
  deleteNotification,
  importNotifications,
  revokeNotification,

  // User notifications
  getUserNotifications,
  getUnreadNotifications,
  markAsRead,
  markAllAsRead,
  countUnread,
  checkStudentIds,

  // Gửi thông báo
  sendNotification,
  createAndSendNotification,
};
