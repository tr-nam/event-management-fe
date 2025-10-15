import axios from "axios";

const API_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ===================== AUTH =====================

// Đăng nhập
// Hàm login
async function login({ username, password }) {
  try {
    const res = await api.post("/login", { username, password });
    return res.data;
  } catch (error) {
    if (error.response) return error.response.data;
    return { success: false, message: "Lỗi kết nối server" };
  }
}

// Đăng xuất
async function logout() {
  try {
    const token = getToken();
    const res = await api.post(
      "/logout",
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    removeToken();
    return res.data;
  } catch (error) {
    if (error.response) return error.response.data;
    return { success: false, message: "Lỗi kết nối server" };
  }
}

// Lấy profile người dùng
async function getProfile() {
  try {
    const token = getToken();
    const res = await api.get("/profile", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  } catch (error) {
    if (error.response) return error.response.data;
    return { success: false, message: "Lỗi kết nối server" };
  }
}

// ===================== PASSWORD RESET =====================

// Gửi mã xác nhận OTP về email
async function sendResetCode(email) {
  try {
    const res = await api.post("/send-reset-code", { email });
    return res.data;
  } catch (error) {
    if (error.response) return error.response.data;
    return { success: false, message: "Không thể gửi mã xác nhận" };
  }
}

// Xác minh mã OTP
async function verifyResetCode({ email, code }) {
  try {
    const res = await api.post("/verify-reset-code", { email, code });
    return res.data;
  } catch (error) {
    if (error.response) return error.response.data;
    return { success: false, message: "Mã xác nhận không hợp lệ" };
  }
}

// Đặt lại mật khẩu mới
async function resetPassword({ email, code, new_password }) {
  try {
    const res = await api.post("/reset-password", {
      email,
      code,
      new_password,
    });
    return res.data;
  } catch (error) {
    if (error.response) return error.response.data;
    return { success: false, message: "Không thể đặt lại mật khẩu" };
  }
}

// ===================== TOKEN UTILS =====================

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

// ===================== EXPORT =====================

export default {
  login,
  logout,
  getProfile,

  sendResetCode,
  verifyResetCode,
  resetPassword,

  setToken,
  getToken,
  removeToken,
  isAuthenticated,
};
