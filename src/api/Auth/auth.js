import axios from "axios";

const API_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Ví dụ hàm login
async function login({ username, password }) {
  try {
    const res = await api.post("/login", { username, password });
    return res.data;
  } catch (error) {
    if (error.response) return error.response.data;
    return { success: false, message: "Lỗi kết nối server" };
  }
}

// Hàm tiện ích
function getToken() {
  return localStorage.getItem("authToken");
}

function isAuthenticated() {
  return !!getToken();
}

export default {
  login,
  getToken,
  isAuthenticated,
};
