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

// Lấy danh sách tất cả khoa
async function getFaculties() {
  try {
    const res = await api.get("/faculties");
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy danh sách khoa" };
  }
}

// Lấy chi tiết khoa
async function getFaculty(id) {
  try {
    const res = await api.get(`/faculties/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy chi tiết khoa" };
  }
}

// Thêm khoa mới
async function createFaculty(data) {
  try {
    const res = await api.post("/faculties", data);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể tạo khoa" };
  }
}

// Cập nhật khoa
async function updateFaculty(id, data) {
  try {
    const res = await api.put(`/faculties/${id}`, data);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể cập nhật khoa" };
  }
}

// Xóa khoa
async function deleteFaculty(id) {
  try {
    const res = await api.delete(`/faculties/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể xóa khoa" };
  }
}

// Tìm kiếm khoa theo từ khóa
async function searchFaculty(keyword) {
  try {
    const res = await api.get(`/faculties/search?q=${encodeURIComponent(keyword)}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể tìm kiếm khoa" };
  }
}

// Lọc khoa theo trạng thái
async function filterFaculty(status) {
  try {
    const res = await api.get(`/faculties/filter?status=${status}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lọc khoa" };
  }
}

// -------------------- EXPORT --------------------
export default {
  getFaculties,
  getFaculty,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  searchFaculty,
  filterFaculty,
};
