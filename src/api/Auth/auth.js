// src/api/Auth/auth.js
import axios from "axios";

// -------------------- CONFIG --------------------
const API_URL ="http://localhost:8000/api";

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

// -------------------- AXIOS INTERCEPTOR --------------------
// Tự động gắn token cho mọi request nếu có
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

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
    return res.data;
  } catch (err) {
    removeToken(); // vẫn xóa token nếu server lỗi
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

// -------------------- PASSWORD RESET --------------------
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

// -------------------- USER POINTS --------------------
async function getPoints(user_id) {
  try {
    const res = await api.get(`/points/user/${user_id}`);
    return res.data; // { success, data: { points_reward, points_practice } }
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy điểm" };
  }
}

// -------------------- USER REGISTERED EVENTS --------------------
async function getRegisteredEvents(user_id) {
  try {
    const res = await api.get(`/registrations/user/${user_id}`);
    return res.data; // { success: true, data: [...] }
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy danh sách sự kiện đã đăng ký" };
  }
}



// -------------------- EXPORT --------------------
export default {
  // auth
  login,
  logout,
  getProfile,

  // password reset
  sendResetCode,
  verifyResetCode,
  resetPassword,

  // token utils
  setToken,
  getToken,
  removeToken,
  isAuthenticated,

  // user points
  getPoints,

  // user registered events
  getRegisteredEvents,

};
