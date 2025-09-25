import axios from "axios"
import API from "../axios"

export const getCsrfCookie = () => {
    return axios.get(`${import.meta.env.VITE_API_ORIGIN}/sanctum/csrf-cookie`, {
        withCredentials: true,
    });
}

export const loginApi = (data) => {
    return API.post("/v1/login", data)
}