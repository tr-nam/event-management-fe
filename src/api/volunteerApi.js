import api from './axios';

export const volunteerApi = {
  // Lấy danh sách tất cả TNV
  getAll: async () => {
    const response = await api.get('/volunteers');
    return response.data;
  },

  // Lấy chi tiết một TNV
  getById: async (volunteerId) => {
    const response = await api.get(`/volunteers/${volunteerId}`);
    return response.data;
  },

  // Phân công TNV mới
  assignVolunteer: async (data) => {
    const response = await api.post('/volunteers/assign', data);
    return response.data;
  },

  // Lấy TNV theo phiên sự kiện
  getBySession: async (sessionId) => {
    const response = await api.get(`/volunteers/session/${sessionId}`);
    return response.data;
  },

  // Thống kê TNV theo phiên
  getStatistics: async (sessionId) => {
    const response = await api.get(`/volunteers/session/${sessionId}/statistics`);
    return response.data;
  },

  // Lấy phân công theo user
  getByUser: async (userId) => {
    const response = await api.get(`/volunteers/user/${userId}`);
    return response.data;
  },

  // Cập nhật phân công TNV
  update: async (volunteerId, data) => {
    const response = await api.put(`/volunteers/${volunteerId}`, data);
    return response.data;
  },

  // Hủy phân công TNV
  delete: async (volunteerId) => {
    const response = await api.delete(`/volunteers/${volunteerId}`);
    return response.data;
  },
};

