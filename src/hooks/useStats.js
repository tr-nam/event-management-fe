import { useQuery } from "@tanstack/react-query";
import { getStats } from "@/api/Volunteers/dashboard";

export const useStats = (eventId) => {
    return useQuery({
        queryKey: ["stats", eventId],
        queryFn: async () => {
            const res = await getStats(eventId);
            return res.data.data;
        },
        enabled: !!eventId,
    });
};
