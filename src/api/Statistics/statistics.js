// src/api/Statistics/statistics.js
import axios from "axios"; // Vẫn cần axios
import authApi from "@/api/Auth/auth"; // Import file auth để lấy token

const API_URL = "http://localhost:8000/api";

/**
 * Hàm xử lý lỗi AN TOÀN
 * Đảm bảo luôn trả về { success: false, message: "..." }
 */
function handleApiError(err, defaultMessage = "Lỗi không xác định") {
  if (err.response && err.response.data && typeof err.response.data === 'object' && err.response.data.message) {
     return err.response.data; 
  }
  if (err.response) {
    return { 
      success: false, 
      message: `Lỗi từ server: ${err.response.status} (${err.response.statusText || defaultMessage})` 
    };
  }
  if (err.request) {
     return { success: false, message: "Lỗi mạng hoặc không thể kết nối đến server." };
  }
  return { success: false, message: err.message || defaultMessage };
}

// Hàm lấy thống kê 1 sự kiện
export async function getEventStatistics(eventId) {
  try {
    if (!eventId) throw new Error("eventId is required");

    // ✅ SỬA LẠI TỪ ĐÂY
    const token = authApi.getToken(); // Lấy token từ file auth
    if (!token) {
        return { success: false, message: "Lỗi: Người dùng chưa đăng nhập (token is null)." };
    }

    // Dùng axios gốc nhưng truyền token vào headers
    const res = await axios.get(`${API_URL}/events/${eventId}/statistics`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    // ✅ ĐẾN ĐÂY

    // backend trả về { success: true, event_id, total_registrations, ... }
    return res.data;
  } catch (err) {
    // ✅ DÙNG HÀM XỬ LÝ LỖI MỚI
    return handleApiError(err, "Lỗi khi gọi API thống kê");
  }
}
