import axios from "axios";

// -------------------- CONFIG --------------------
const API_URL = "http://localhost:8000/api"; // đổi URL nếu cần

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// -------------------- TOKEN INTERCEPTOR --------------------
function getToken() {
  return localStorage.getItem("authToken");
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// -------------------- API METHODS --------------------

// Lấy danh sách tất cả ngành
async function getMajors(page = 1) {
  try {
    const res = await api.get(`/majors?page=${page}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy danh sách ngành" };
  }
}

// Lấy chi tiết ngành
async function getMajor(id) {
  try {
    const res = await api.get(`/majors/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy chi tiết ngành" };
  }
}

// Thêm ngành mới
async function createMajor(data) {
  try {
    const res = await api.post("/majors", data);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể tạo ngành" };
  }
}

// Cập nhật ngành
async function updateMajor(id, data) {
  try {
    const res = await api.put(`/majors/${id}`, data);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể cập nhật ngành" };
  }
}

// Xóa ngành
async function deleteMajor(id) {
  try {
    const res = await api.delete(`/majors/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể xóa ngành" };
  }
}

// Tìm kiếm ngành theo từ khóa
async function searchMajor(keyword) {
  try {
    const res = await api.get(`/majors/search?q=${encodeURIComponent(keyword)}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể tìm kiếm ngành" };
  }
}

// Lọc ngành theo trạng thái
async function filterMajor(status) {
  try {
    const res = await api.get(`/majors/filter?status=${status}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lọc ngành" };
  }
}

// -------------------- EXPORT --------------------
export default {
  getMajors,
  getMajor,
  createMajor,
  updateMajor,
  deleteMajor,
  searchMajor,
  filterMajor,
};
