// src/api/Permission/permission.js
import axios from "axios";

// -------------------- CONFIG --------------------
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: BASE_URL,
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

// Lấy danh sách permissions với pagination
async function getPermissions(page = 1, perPage = 10, keyword = "") {
  try {
    const params = {
      page,
      per_page: perPage,
    };
    if (keyword && keyword.trim() !== "") {
      params.keyword = keyword.trim();
    }

    const res = await api.get("/permissions", { params });
    return res.data;
  } catch (err) {
    if (err.response) {
      throw err;
    }
    throw new Error("Không thể lấy danh sách quyền");
  }
}

// Lấy chi tiết permission
async function getPermission(id) {
  try {
    const res = await api.get(`/permissions/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) {
      throw err;
    }
    throw new Error("Không thể lấy chi tiết quyền");
  }
}

// Tạo permission mới
async function createPermission(data) {
  try {
    const res = await api.post("/permissions", data);
    return res.data;
  } catch (err) {
    if (err.response) {
      const error = new Error(err.response.data?.message || "Không thể tạo quyền");
      error.response = err.response;
      throw error;
    }
    throw new Error("Không thể tạo quyền");
  }
}

// Cập nhật permission
async function updatePermission(id, data) {
  try {
    const res = await api.put(`/permissions/${id}`, data);
    return res.data;
  } catch (err) {
    if (err.response) {
      const error = new Error(err.response.data?.message || "Không thể cập nhật quyền");
      error.response = err.response;
      throw error;
    }
    throw new Error("Không thể cập nhật quyền");
  }
}

// Xóa permission
async function deletePermission(id) {
  try {
    const res = await api.delete(`/permissions/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) {
      const error = new Error(err.response.data?.message || "Không thể xóa quyền");
      error.response = err.response;
      throw error;
    }
    throw new Error("Không thể xóa quyền");
  }
}

// -------------------- EXPORT --------------------
export default {
  getPermissions,
  getPermission,
  createPermission,
  updatePermission,
  deletePermission,
};

