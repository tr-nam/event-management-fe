// src/api/Auth/auth.js
import axios from "axios";

// -------------------- CONFIG --------------------

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// -------------------- TOKEN UTILS --------------------
function setToken(token) {
  localStorage.setItem("authToken", token);
}

function getToken() {
  return localStorage.getItem("authToken");
}

function removeToken() {
  localStorage.removeItem("authToken");
}

function isAuthenticated() {
  return !!getToken();
}

// -------------------- USER UTILS (PHẦN THÊM MỚI) --------------------
function setUser(user) {
  if (user) {
    localStorage.setItem("authUser", JSON.stringify(user));
  } else {
    localStorage.removeItem("authUser");
  }
}

function getUser() {
  const user = localStorage.getItem("authUser");
  try {
    return user ? JSON.parse(user) : null;
  } catch (e) {
    console.error("Lỗi khi parse dữ liệu user:", e);
    removeUser();
    return null;
  }
}

function removeUser() {
  localStorage.removeItem("authUser");
}

// -------------------- AXIOS INTERCEPTOR --------------------
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor để xử lý tài khoản bị khóa
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 403 && error.response?.data?.requires_logout) {
      // Tài khoản bị khóa trong quá trình sử dụng
      removeToken();
      removeUser();
      // Reload trang để redirect về login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// -------------------- AUTH --------------------
async function login({ username, password }) {
  try {
    const res = await api.post("/login", { username, password });
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Lỗi kết nối server" };
  }
}

async function logout() {
  try {
    const res = await api.post("/logout");
    removeToken();
    removeUser(); // <<< SỬA ĐỔI
    return res.data;
  } catch (err) {
    removeToken();
    removeUser(); // <<< SỬA ĐỔI
    if (err.response) return err.response.data;
    return { success: false, message: "Lỗi kết nối server" };
  }
}

async function getProfile() {
  try {
    const res = await api.get("/profile");
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Lỗi kết nối server" };
  }
}

// -------------------- PASSWORD RESET (Giữ nguyên) --------------------
async function sendResetCode(email) {
  try {
    const res = await api.post("/send-reset-code", { email });
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể gửi mã xác nhận" };
  }
}

async function verifyResetCode({ email, code }) {
  try {
    const res = await api.post("/verify-reset-code", { email, code });
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Mã xác nhận không hợp lệ" };
  }
}

async function resetPassword({ email, code, new_password }) {
  try {
    const res = await api.post("/reset-password", { email, code, new_password });
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể đặt lại mật khẩu" };
  }
}

// -------------------- USER POINTS (Giữ nguyên) --------------------
async function getPoints(user_id) {
  try {
    const res = await api.get(`/points/user/${user_id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy điểm" };
  }
}

// -------------------- USER REGISTERED EVENTS (Giữ nguyên) --------------------
async function getRegisteredEvents(user_id) {
  try {
    const res = await api.get(`/registrations/user/${user_id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return {
      success: false,
      message: "Không thể lấy danh sách sự kiện đã đăng ký",
    };
  }
}

// -------------------- EXPORT --------------------
export default {
  // auth
  login,
  logout,
  getProfile,
  getAccessMap,

  // password reset
  sendResetCode,
  verifyResetCode,
  resetPassword,

  // token utils
  setToken,
  getToken,
  removeToken,
  isAuthenticated,

  // user utils (<<< SỬA ĐỔI)
  setUser,
  getUser,
  removeUser,

  // user points
  getPoints,

  // user registered events
  getRegisteredEvents,
};

async function getAccessMap() {
  try {
    const res = await api.get("/access-map");
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể tải quyền truy cập" };
  }
}