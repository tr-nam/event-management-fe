import axios from "axios"
import Cookies from 'js-cookie';

const fallbackBaseURL = "http://localhost:8000/api";
const baseURL = (import.meta.env && import.meta.env.VITE_API_URL) ? import.meta.env.VITE_API_URL : fallbackBaseURL;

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

export default API