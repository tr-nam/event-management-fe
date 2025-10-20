import axios from "axios";

// URL gốc của API backend Laravel
const API_ROOT = "http://localhost:8000";
const API_BASE = `${API_ROOT}/api/banners`;

const BannerApi = {
    // =======================
    // 🔹 CẤU HÌNH HEADER
    // =======================
    getConfig: () => {
        const token = localStorage.getItem("authToken");
        return {
            headers: {
                Authorization: token ? `Bearer ${token}` : "",
                "Content-Type": "application/json",
            },
        };
    },

    // =======================
    // 🔹 LẤY TẤT CẢ BANNER
    // =======================
    getAll: async () => {
        try {
            const res = await axios.get(API_BASE, BannerApi.getConfig());

            // Chuẩn hóa URL ảnh
            const dataWithAbsoluteUrls = res.data.map((b) => {
                let imageUrl = b.media_image_url;

                // Nếu đường dẫn chưa có http(s), nối thêm domain backend
                if (imageUrl && !imageUrl.startsWith("http")) {
                    imageUrl = `${API_ROOT}${imageUrl}`;
                }

                return { ...b, media_image_url: imageUrl };
            });

            return dataWithAbsoluteUrls;
        } catch (err) {
            console.error("❌ Lỗi getAll:", err);
            return [];
        }
    },

    // =======================
    // 🔹 LẤY THEO ID
    // =======================
    getById: async (id) => {
        try {
            const res = await axios.get(`${API_BASE}/${id}`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error(`❌ Lỗi getById(${id}):`, err);
            return null;
        }
    },

    // =======================
    // 🔹 TẠO BANNER
    // =======================
    create: async (banner) => {
        try {
            const res = await axios.post(API_BASE, banner, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("❌ Lỗi create:", err);
            return null;
        }
    },

    // =======================
    // 🔹 CẬP NHẬT BANNER
    // =======================
    update: async (id, banner) => {
        try {
            const token = localStorage.getItem("authToken");

            // Nếu có ảnh (file), gửi dưới dạng FormData
            let dataToSend;
            let headers;

            if (banner instanceof FormData) {
                dataToSend = banner;
                headers = {
                    Authorization: token ? `Bearer ${token}` : "",
                    "Content-Type": "multipart/form-data",
                };
            } else {
                dataToSend = banner;
                headers = {
                    Authorization: token ? `Bearer ${token}` : "",
                    "Content-Type": "application/json",
                };
            }

            const res = await axios.post(`${API_BASE}/${id}?_method=PUT`, dataToSend, { headers });
            return res.data;
        } catch (err) {
            console.error(`❌ Lỗi update(${id}):`, err);
            return null;
        }
    },

    // =======================
    // 🔹 XOÁ BANNER
    // =======================
    delete: async (id) => {
        try {
            const res = await axios.delete(`${API_BASE}/${id}`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error(`❌ Lỗi delete(${id}):`, err);
            return null;
        }
    },

    // =======================
    // 🔹 KÍCH HOẠT / VÔ HIỆU HOÁ
    // =======================
    activate: async (id) => {
        try {
            const res = await axios.post(`${API_BASE}/${id}/activate`, {}, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error(`❌ Lỗi activate(${id}):`, err);
            return null;
        }
    },

    deactivate: async (id) => {
        try {
            const res = await axios.post(`${API_BASE}/${id}/deactivate`, {}, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error(`❌ Lỗi deactivate(${id}):`, err);
            return null;
        }
    },

    // =======================
    // 🔹 GIA HẠN HIỂN THỊ
    // =======================
    extend: async (id, days) => {
        try {
            const res = await axios.post(`${API_BASE}/${id}/extend`, { days }, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error(`❌ Lỗi extend(${id}):`, err);
            return null;
        }
    },

    // =======================
    // 🔹 UPLOAD ẢNH
    // =======================
    uploadImage: async (file) => {
        try {
            const token = localStorage.getItem("authToken");
            const formData = new FormData();
            formData.append("image", file);

            const res = await axios.post(`${API_BASE}/upload-image`, formData, {
                headers: {
                    Authorization: token ? `Bearer ${token}` : "",
                    "Content-Type": "multipart/form-data",
                },
            });

            return res.data;
        } catch (err) {
            console.error("❌ Lỗi uploadImage:", err);
            return null;
        }
    },

    // =======================
    // 🔹 LẤY CÁC LOẠI DANH SÁCH
    // =======================
    getActive: async () => {
        try {
            const res = await axios.get(`${API_BASE}/active`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("❌ Lỗi getActive:", err);
            return [];
        }
    },

    getActiveLimited: async (limit = 5) => {
        try {
            const res = await axios.get(`${API_BASE}/active-limited?limit=${limit}`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("❌ Lỗi getActiveLimited:", err);
            return [];
        }
    },

    getUpcoming: async () => {
        try {
            const res = await axios.get(`${API_BASE}/upcoming`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("❌ Lỗi getUpcoming:", err);
            return [];
        }
    },

    getExpired: async () => {
        try {
            const res = await axios.get(`${API_BASE}/expired`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("❌ Lỗi getExpired:", err);
            return [];
        }
    },

    // =======================
    // 🔹 THỐNG KÊ
    // =======================
    statistics: async () => {
        try {
            const res = await axios.get(`${API_BASE}/statistics`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("❌ Lỗi statistics:", err);
            return {};
        }
    },
};

export default BannerApi;
