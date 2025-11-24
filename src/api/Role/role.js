// src/api/Role/role.js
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

// Lấy danh sách roles với pagination
async function getRoles(page = 1, perPage = 10, keyword = "", status = "") {
  try {
    const params = {
      page,
      per_page: perPage,
    };
    if (keyword && keyword.trim() !== "") {
      params.keyword = keyword.trim();
    }
    if (status !== "" && status !== null && status !== undefined) {
      params.status = status;
    }

    const res = await api.get("/roles", { params });
    return res.data;
  } catch (err) {
    if (err.response) {
      throw err;
    }
    throw new Error("Không thể lấy danh sách vai trò");
  }
}

// Lấy chi tiết role
async function getRole(id) {
  try {
    const res = await api.get(`/roles/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) {
      throw err;
    }
    throw new Error("Không thể lấy chi tiết vai trò");
  }
}

// Tạo role mới
async function createRole(data) {
  try {
    const res = await api.post("/roles", data);
    return res.data;
  } catch (err) {
    if (err.response) {
      throw err;
    }
    throw new Error("Không thể tạo vai trò");
  }
}

// Cập nhật role
async function updateRole(id, data) {
  try {
    const res = await api.put(`/roles/${id}`, data);
    return res.data;
  } catch (err) {
    if (err.response) {
      throw err;
    }
    throw new Error("Không thể cập nhật vai trò");
  }
}

// Xóa role
async function deleteRole(id) {
  try {
    const res = await api.delete(`/roles/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) {
      // Throw error với response data để frontend có thể xử lý
      const error = new Error(err.response.data?.message || "Không thể xóa vai trò");
      error.response = err.response;
      throw error;
    }
    throw new Error("Không thể xóa vai trò");
  }
}

// -------------------- EXPORT --------------------
export default {
  getRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
};

