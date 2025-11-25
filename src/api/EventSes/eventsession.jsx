import axios from "axios";

const API_BASE = `${import.meta.env.VITE_API_URL}/event-sessions`;

// Lấy danh sách tất cả phiên
export const getEventSessions = async (params = {}, token) => {
    const res = await axios.get(API_BASE, {
        params,
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return res.data;
};

// Tạo phiên sự kiện mới
export const createEventSessions = async (data, token) => {
    const res = await axios.post(API_BASE, data, {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    });
    return res.data;
};

// Lấy thông tin chii tiết của phiên sự kiện
export const getEventSessionById = async (id, token) => {
    // Dùng route public cho user (không cần quyền dashboard)
    const res = await axios.get(`${API_BASE}/${id}/view`,{
        headers: {
            Authorization: `Bearer ${token}`
        },
    });
    return res.data;
};

// Lấy danh sách phiên của 1 sự kiện cụ thể
export const getSessionByEvent = async (eventId, token) => {
    const res = await axios.get(`${API_BASE}/by-event/${eventId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return res.data;
};

// Cập nhật phiên
export const updateEventSessions = async (id, data, token) => {
    const res = await axios.put(`${API_BASE}/${id}`, data, {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    });
    return res.data;
};

// Xóa phiên sự kiện
export const deleteEventSessions = async (id, token) => {
    const res = await axios.delete(`${API_BASE}/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return res.data;
};
