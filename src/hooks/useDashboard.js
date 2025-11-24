import { getDashboardStats } from "@/api/Dashboard/dashboard";
import { useQuery } from "@tanstack/react-query"

export const useDashboard = () => {
    return useQuery({
        queryKey: ["dashboard-stats"],
        queryFn: async () => {
            const res = await getDashboardStats();
            return res.data.data;
        },
    });
}