import { getReportShift } from "@/api/Volunteers/dashboard";
import { useQuery } from "@tanstack/react-query";

export const useReportShift = () => {
    return useQuery({
        queryKey: ["reportShift"],
        queryFn: async () => {
            const res = await getReportShift();
            return res.data;
        },
        refetchOnMount: true,
        refetchOnWindowFocus: true,
        staleTime: 0,
    });
};
