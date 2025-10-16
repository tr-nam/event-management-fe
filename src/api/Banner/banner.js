import axios from "axios";

const API_BASE = "http://localhost:8000/api/banners";

const BannerApi = {
    // Hàm helper lấy config với token động
    getConfig: () => {
        const token = localStorage.getItem("authToken");
        return {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        };
    },

    // Lấy tất cả banner
    getAll: async () => {
        try {
            const res = await axios.get(API_BASE, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi getAll:", err);
            return [];
        }
    },

    // Xem chi tiết banner
    getById: async (id) => {
        try {
            const res = await axios.get(`${API_BASE}/${id}`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi getById:", err);
            return null;
        }
    },

    // Tạo banner mới
    create: async (banner) => {
        try {
            const res = await axios.post(API_BASE, banner, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi create:", err);
            return null;
        }
    },

    // Cập nhật banner
    update: async (id, banner) => {
        try {
            const res = await axios.put(`${API_BASE}/${id}`, banner, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi update:", err);
            return null;
        }
    },

    // Xóa banner
    delete: async (id) => {
        try {
            const res = await axios.delete(`${API_BASE}/${id}`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi delete:", err);
            return null;
        }
    },

    // Kích hoạt banner
    activate: async (id) => {
        try {
            const res = await axios.post(`${API_BASE}/${id}/activate`, {}, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi activate:", err);
            return null;
        }
    },

    // Vô hiệu hóa banner
    deactivate: async (id) => {
        try {
            const res = await axios.post(`${API_BASE}/${id}/deactivate`, {}, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi deactivate:", err);
            return null;
        }
    },

    // Gia hạn banner
    extend: async (id, days) => {
        try {
            const res = await axios.post(`${API_BASE}/${id}/extend`, { days }, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi extend:", err);
            return null;
        }
    },

    // Upload ảnh banner
    uploadImage: async (file) => {
        try {
            const token = localStorage.getItem("banner_token");
            const formData = new FormData();
            formData.append("image", file);

            const res = await axios.post(`${API_BASE}/upload-image`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });

            return res.data;
        } catch (err) {
            console.error("Lỗi uploadImage:", err);
            return null;
        }
    },

    // Lấy banner đang hiển thị
    getActive: async () => {
        try {
            const res = await axios.get(`${API_BASE}/active`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi getActive:", err);
            return [];
        }
    },

    // Lấy banner active có giới hạn
    getActiveLimited: async (limit = 5) => {
        try {
            const res = await axios.get(`${API_BASE}/active-limited?limit=${limit}`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi getActiveLimited:", err);
            return [];
        }
    },

    // Lấy banner sắp hiển thị
    getUpcoming: async () => {
        try {
            const res = await axios.get(`${API_BASE}/upcoming`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi getUpcoming:", err);
            return [];
        }
    },

    // Lấy banner hết hạn
    getExpired: async () => {
        try {
            const res = await axios.get(`${API_BASE}/expired`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi getExpired:", err);
            return [];
        }
    },

    // Thống kê banner
    statistics: async () => {
        try {
            const res = await axios.get(`${API_BASE}/statistics`, BannerApi.getConfig());
            return res.data;
        } catch (err) {
            console.error("Lỗi statistics:", err);
            return {};
        }
    },
};

export default BannerApi;
