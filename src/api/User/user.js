// src/api/User/user.js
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

// Lấy danh sách users với pagination
async function getUsers(page = 1, perPage = 10, keyword = "", facultyId = "", status = "") {
  try {
    const params = {
      page,
      per_page: perPage,
    };
    if (keyword && keyword.trim() !== "") {
      params.keyword = keyword.trim();
    }
    if (facultyId && facultyId !== "") {
      params.faculty_id = facultyId;
    }
    if (status !== "" && status !== null && status !== undefined) {
      params.status = status;
    }

    console.log("API getUsers params:", params); // Debug log
    
    const res = await api.get("/users", { params });
    console.log("API getUsers response:", res.data); // Debug log
    return res.data;
  } catch (err) {
    console.error("Error fetching users:", err);
    if (err.response) {
      console.error("Response error:", err.response.data);
      return err.response.data;
    }
    return { success: false, message: "Không thể lấy danh sách người dùng" };
  }
}

// Lấy chi tiết user
async function getUser(id) {
  try {
    const res = await api.get(`/users/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy chi tiết người dùng" };
  }
}

// Tạo user mới
async function createUser(data) {
  try {
    const res = await api.post("/users", data);
    return res.data;
  } catch (err) {
    // Throw error để component có thể catch và xử lý
    if (err.response) {
      throw err; // Throw lại để component xử lý error.response.data.errors
    }
    throw new Error("Không thể tạo người dùng");
  }
}

// Cập nhật user
async function updateUser(id, data) {
  try {
    const res = await api.put(`/users/${id}`, data);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể cập nhật người dùng" };
  }
}

// Xóa user
async function deleteUser(id) {
  try {
    const res = await api.delete(`/users/${id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể xóa người dùng" };
  }
}

// Lấy danh sách faculties
async function getFaculties() {
  try {
    const res = await api.get("/faculties");
    return res.data;
  } catch (err) {
    console.error("Error fetching faculties:", err);
    if (err.response) {
      console.error("Response error:", err.response.data);
      return err.response.data;
    }
    return { success: false, message: "Không thể lấy danh sách khoa" };
  }
}

// Lấy danh sách majors theo faculty
async function getMajorsByFaculty(facultyId) {
  try {
    const res = await api.get(`/majors/faculty/${facultyId}`);
    return res.data;
  } catch (err) {
    console.error("Error fetching majors:", err);
    if (err.response) {
      console.error("Response error:", err.response.data);
      return err.response.data;
    }
    return { success: false, message: "Không thể lấy danh sách ngành" };
  }
}

// Lấy danh sách classes theo major
async function getClassesByMajor(majorId) {
  try {
    const res = await api.get(`/classes/major/${majorId}`);
    return res.data;
  } catch (err) {
    console.error("Error fetching classes:", err);
    if (err.response) {
      console.error("Response error:", err.response.data);
      return err.response.data;
    }
    return { success: false, message: "Không thể lấy danh sách lớp" };
  }
}

// Lấy danh sách classes theo faculty (giữ lại để tương thích)
async function getClassesByFaculty(facultyId) {
  try {
    const res = await api.get(`/classes/faculty/${facultyId}`);
    return res.data;
  } catch (err) {
    console.error("Error fetching classes:", err);
    if (err.response) {
      console.error("Response error:", err.response.data);
      return err.response.data;
    }
    return { success: false, message: "Không thể lấy danh sách lớp" };
  }
}

// Lấy danh sách tất cả classes
async function getClasses() {
  try {
    const res = await api.get("/classes");
    return res.data;
  } catch (err) {
    console.error("Error fetching classes:", err);
    if (err.response) {
      console.error("Response error:", err.response.data);
      return err.response.data;
    }
    return { success: false, message: "Không thể lấy danh sách lớp" };
  }
}

// -------------------- EXPORT --------------------
export default {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getFaculties,
  getMajorsByFaculty,
  getClassesByMajor,
  getClassesByFaculty,
  getClasses,
};

