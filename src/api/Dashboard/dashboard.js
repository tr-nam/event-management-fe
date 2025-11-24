import API from "@/api/axios";

export const getDashboardStats = async () => {
    return await API.get("/dashboard");
}