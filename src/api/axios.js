import axios from "axios"
import Cookies from 'js-cookie';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "",
    withCredentials: true,
    headers: {
        'Accept': 'application/json',
    }
})

API.interceptors.request.use((config) => {
    const token = Cookies.get('XSRF-TOKEN');
    if (token) {
        config.headers = config.headers || {};
        config.headers['X-XSRF-TOKEN'] = decodeURIComponent(token);
    }
    return config;
});

export default API