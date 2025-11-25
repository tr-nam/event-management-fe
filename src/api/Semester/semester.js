// src/api/Semesters/semesters.js
import axios from "axios";

// -------------------- CONFIG --------------------
const API_URL = import.meta.env.VITE_API_URL;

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

// Lấy danh sách tất cả học kỳ
async function getSemesters() {
  try {
    const res = await api.get("/semesters");
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy danh sách học kỳ" };
  }
}

// Lấy chi tiết học kỳ
async function getSemester(id) {
  try {
    const res = await api.get(`/semesters/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy chi tiết học kỳ" };
  }
}

// Thêm học kỳ mới
async function createSemester(data) {
  try {
    const res = await api.post("/semesters", data);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể tạo học kỳ" };
  }
}

// Cập nhật học kỳ
async function updateSemester(id, data) {
  try {
    const res = await api.put(`/semesters/${id}`, data);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể cập nhật học kỳ" };
  }
}

// Xóa học kỳ
async function deleteSemester(id) {
  try {
    const res = await api.delete(`/semesters/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể xóa học kỳ" };
  }
}

// Tìm kiếm học kỳ theo từ khóa
async function searchSemester(keyword) {
  try {
    const res = await api.get(`/semesters/search?q=${encodeURIComponent(keyword)}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể tìm kiếm học kỳ" };
  }
}

// Lọc học kỳ theo trạng thái
async function filterSemester(status) {
  try {
    const res = await api.get(`/semesters/filter?status=${status}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lọc học kỳ" };
  }
}

// -------------------- EXPORT --------------------
export default {
  getSemesters,
  getSemester,
  createSemester,
  updateSemester,
  deleteSemester,
  searchSemester,
  filterSemester,
};
