import { useMutation, useQueryClient } from "@tanstack/react-query";
import { checkInManual, checkOutManual } from "@/api/Volunteers/dashboard";

export const useCheckInManual = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload) => {
            const res = await checkInManual(payload);
            if (!res.data.success) {
                throw new Error(res.data.message || "Check-In thất bại");
            }
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(["stats"]);
        },
        onError: (err) => {
            console.error(err);
        }
    });
};

export const useCheckOutManual = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (payload) => {
            const res = await checkOutManual(payload);
            if (!res.data.success) {
                throw new Error(res.data.message || "Check-Out thất bại");
            }
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(["stats"]);
        },
        onError: (err) => {
            console.error(err);
        }
    });
};
