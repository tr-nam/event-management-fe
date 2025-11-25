// src/api/Classes/class.js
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

// Lấy danh sách tất cả lớp
async function getClasses() {
  try {
    const res = await api.get("/classes");
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy danh sách lớp" };
  }
}

// Lấy chi tiết lớp
async function getClass(id) {
  try {
    const res = await api.get(`/classes/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy chi tiết lớp" };
  }
}

// Thêm lớp mới
async function createClass(data) {
  try {
    const res = await api.post("/classes", data);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể tạo lớp" };
  }
}

// Cập nhật lớp
async function updateClass(id, data) {
  try {
    const res = await api.put(`/classes/${id}`, data);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể cập nhật lớp" };
  }
}

// Xóa lớp
async function deleteClass(id) {
  try {
    const res = await api.delete(`/classes/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể xóa lớp" };
  }
}

// Tìm kiếm lớp theo từ khóa (ví dụ theo tên lớp hoặc mã lớp)
async function searchClass(keyword) {
  try {
    const res = await api.get(`/classes/search?q=${encodeURIComponent(keyword)}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể tìm kiếm lớp" };
  }
}

// Lọc lớp theo trạng thái (active/inactive)
async function filterClass(status) {
  try {
    const res = await api.get(`/classes/filter?status=${status}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lọc lớp" };
  }
}

// -------------------- EXPORT --------------------
export default {
  getClasses,
  getClass,
  createClass,
  updateClass,
  deleteClass,
  searchClass,
  filterClass,
};
