// src/api/Auth/auth.js
import axios from "axios";

// -------------------- 1. CONFIG --------------------

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// -------------------- 2. LOCAL STORAGE UTILS --------------------

// --- Token ---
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

// --- User Info ---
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


api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


api.interceptors.response.use(
  (response) => {

    return response;
  },
  (error) => {
    const { response } = error;

    if (response) {

      if (response.status === 401) {
        console.warn("Token đã hết hạn hoặc không hợp lệ. Đang đăng xuất...");


        removeToken();
        removeUser();


        if (window.location.pathname !== '/login') {
            window.location.href = "/login";
        }
      }
    }

    return Promise.reject(error);
  }
);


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
    // Logout thành công -> Xóa data
    removeToken();
    removeUser();
    return res.data;
  } catch (err) {
    // Kể cả lỗi mạng cũng xóa data cho an toàn
    removeToken();
    removeUser();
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

// --- Password Reset ---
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

// --- User Logic (Points, Events) ---
async function getPoints(user_id) {
  try {
    const res = await api.get(`/points/user/${user_id}`);
    return res.data;
  } catch (err) {
    if (err.response) return err.response.data;
    return { success: false, message: "Không thể lấy điểm" };
  }
}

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

// -------------------- 5. EXPORT --------------------
export default {
  // Methods
  login,
  logout,
  getProfile,
  getAccessMap,

  // password reset
  sendResetCode,
  verifyResetCode,
  resetPassword,
  getPoints,
  getRegisteredEvents,

  // Utils
  setToken,
  getToken,
  removeToken,
  isAuthenticated,
  setUser,
  getUser,
  removeUser,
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