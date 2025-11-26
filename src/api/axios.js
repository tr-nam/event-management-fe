import axios from "axios"
import Cookies from 'js-cookie';

const fallbackBaseURL = "http://localhost:8000/api";
const baseURL = import.meta.env.VITE_API_URL || fallbackBaseURL;

const API = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
        'Accept': 'application/json',
    }
})

API.interceptors.request.use((config) => {
    const token = Cookies.get('XSRF-TOKEN');
    const authToken = localStorage.getItem('authToken');

    if (token) {
        config.headers = config.headers || {};
        config.headers['X-XSRF-TOKEN'] = decodeURIComponent(token);
    }

    if (authToken) {
        config.headers = config.headers || {};
        config.headers['Authorization'] = `Bearer ${authToken}`;
    }

    return config;
});

// Response interceptor để xử lý lỗi 403
API.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 403) {
            // Nếu là lỗi 403, refresh access map
            try {
                const authService = await import('./Auth/auth');
                await authService.default.getAccessMap();
                // Dispatch event để các component có thể xử lý
                window.dispatchEvent(new CustomEvent('access-refreshed'));
            } catch (err) {
                console.error('Lỗi khi refresh access:', err);
            }
        }
        return Promise.reject(error);
    }
);

export default API