import axios from "axios";

const API_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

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

// === Thêm các hàm tiện ích ===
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

export default {
  login,
  setToken,      // ✅ thêm dòng này
  getToken,
  removeToken,   // ✅ thêm dòng này
  isAuthenticated,
};
