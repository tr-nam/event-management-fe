import React, { useState, useRef } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import QRScanner from "../../common/QRScanner";
import { checkinVolunteer } from "@/api/Volunteers/checkin";
import { useQueryClient } from "@tanstack/react-query";

const CheckIn = () => {
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [dialogInfo, setDialogInfo] = useState({ title: "", description: "", type: "info" });

    const isProcessingRef = useRef(false);

    const doCheckIn = async (qrText) => {
        if (isProcessingRef.current || open) return;

        isProcessingRef.current = true;
        setLoading(true);

        try {
            const response = await checkinVolunteer({
                qr_token: qrText,
            });

            const attendee = response.data.data.attendee;
            queryClient.invalidateQueries(["stats"]);
            setDialogInfo({
                title: "Điểm danh thành công!",
                description: `Chào mừng bạn, ${attendee.name}!\nMã sinh viên: ${attendee.student_id}\nThời gian điểm danh: ${response.data.data.checkin_time}`,
                type: "success",
            });
            setOpen(true);
        } catch (err) {
            console.error("❌ Lỗi khi check-in:", err);
            setDialogInfo({
                title: "Điểm danh thất bại!",
                description:
                    err?.response?.data?.message ||
                    "Đã xảy ra lỗi không xác định. Vui lòng thử lại.",
                type: "error",
            });
            setOpen(true);
        } finally {
            setLoading(false);
        }
    };

    const handleScan = (text) => {
        if (!open && !isProcessingRef.current) {
            doCheckIn(text);
        }
    };

    const handleCloseDialog = () => {
        setOpen(false);
        isProcessingRef.current = false;
    };

    return (
        <div className="flex flex-col items-center justify-center px-4 py-8">
            {/* Khi open = true, paused sẽ tạm dừng camera */}
            <QRScanner onScan={handleScan} paused={open} />

            {loading && (
                <div className="mt-4 text-blue-600 bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                    ⏳ Đang xử lý check-in...
                </div>
            )}

            <AlertDialog open={open} onOpenChange={setOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle
                            className={
                                dialogInfo.type === "success"
                                    ? "text-green-600"
                                    : dialogInfo.type === "error"
                                        ? "text-red-600"
                                        : ""
                            }
                        >
                            {dialogInfo.title}
                        </AlertDialogTitle>
                        <AlertDialogDescription className="whitespace-pre-line">
                            {dialogInfo.description}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogAction onClick={handleCloseDialog}>
                            OK
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default CheckIn;
