import authApi from '../Auth/auth'; // sử dụng axios đã có interceptor

// -------------------- API thống kê sự kiện --------------------
async function getEventStatistics(eventId) {
  try {
    const res = await authApi.get(`/events/${eventId}/statistics`);
    return res; // trả về JSON từ backend
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: 'Lỗi kết nối server' };
  }
}

// -------------------- EXPORT --------------------
export default {
  getEventStatistics,
};
