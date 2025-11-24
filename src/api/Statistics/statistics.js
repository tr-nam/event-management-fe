// src/api/Statistics/statistics.js
import axios from "axios";
import authApi from "@/api/Auth/auth"; // ✅ Dùng để lấy token (từ localStorage hoặc context)

const API_URL = import.meta.env.VITE_API_URL;;

/**
 * ✅ Hàm xử lý lỗi thống nhất
 * Trả về: { success: false, message: "..." }
 */
function handleApiError(err, defaultMessage = "Lỗi không xác định") {
  if (err.response && err.response.data && typeof err.response.data === "object" && err.response.data.message) {
    return err.response.data;
  }
  if (err.response) {
    return {
      success: false,
      message: `Lỗi từ server: ${err.response.status} (${err.response.statusText || defaultMessage})`,
    };
  }
  if (err.request) {
    return { success: false, message: "Lỗi mạng hoặc không thể kết nối đến server." };
  }
  return { success: false, message: err.message || defaultMessage };
}

/**
 * ✅ Hàm gọi API lấy thống kê 1 sự kiện
 * Backend route: GET /api/events/{eventId}/statistics
 */
export async function getEventStatistics(eventId) {
  try {
    if (!eventId) throw new Error("Thiếu eventId");

    // 🔒 Lấy token từ hệ thống xác thực
    const token = authApi.getToken ? authApi.getToken() : localStorage.getItem("token");
    if (!token) {
      return { success: false, message: "Người dùng chưa đăng nhập (token không tồn tại)." };
    }

    // 🛰️ Gọi API
    const res = await axios.get(`${API_URL}/events/${eventId}/statistics`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    // ✅ Backend trả về { success: true, event_id, total_registrations, total_participants, completion_rate }
    return res.data;
  } catch (err) {
    return handleApiError(err, "Lỗi khi gọi API thống kê sự kiện");
  }
}
