import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ClipboardList, Pencil, Trash2, Save, Loader2 } from "lucide-react";
import { reportShift, getReportShift, updateReportShift, deletReportShift } from '@/api/Volunteers/dashboard';
import { toast } from 'react-toastify';

const Report = () => {
    const [reportContent, setReportContent] = useState("");
    const [hasReport, setHasReport] = useState(false); // Trạng thái: đã có báo cáo hay chưa
    const [isLoading, setIsLoading] = useState(true);

    // State cho Modal
    const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    // Load dữ liệu khi vào trang
    useEffect(() => {
        fetchReport();
    }, []);

    const fetchReport = async () => {
        try {
            setIsLoading(true);
            const response = await getReportShift();
            // Giả sử backend trả về data null nếu chưa có báo cáo
            if (response.data && response.data.data) {
                setReportContent(response.data.data.content);
                setHasReport(true);
            } else {
                setReportContent("");
                setHasReport(false);
            }
        } catch (error) {
            console.error("Lỗi lấy báo cáo:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Validate nội dung
    const validateContent = () => {
        const trimmed = reportContent.trim();
        if (!trimmed) { toast.error("Vui lòng nhập nội dung!"); return false; }
        if (trimmed.length < 10) { toast.error("Nội dung quá ngắn!"); return false; }
        if (trimmed.length > 1000) { toast.error("Nội dung quá dài!"); return false; }
        return true;
    };

    // Xử lý Gửi mới (Create)
    const handleCreate = async () => {
        if (!validateContent()) return;
        try {
            const response = await reportShift({ content: reportContent });
            if (response.data.success) {
                toast.success("Gửi báo cáo thành công!");
                setHasReport(true); // Chuyển sang trạng thái đã có báo cáo
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi gửi báo cáo.");
        }
    };

    // Xử lý Cập nhật (Update)
    const handleUpdate = async () => {
        if (!validateContent()) return;
        try {
            const response = await updateReportShift({ content: reportContent });
            if (response.data.success) {
                toast.success("Cập nhật báo cáo thành công!");
                setIsUpdateDialogOpen(false);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi cập nhật.");
        }
    };

    // Xử lý Xóa (Delete)
    const handleDelete = async () => {
        try {
            const response = await deletReportShift();
            if (response.data.success) {
                toast.success("Xóa báo cáo thành công!");
                setReportContent("");
                setHasReport(false);
                setIsDeleteDialogOpen(false);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Lỗi khi xóa.");
        }
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <ClipboardList className="w-5 h-5 text-blue-500" />
                    Báo cáo ca trực
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {isLoading ? (
                    <div className="flex justify-center py-4">
                        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                    </div>
                ) : (
                    <>
                        <Textarea
                            value={reportContent}
                            onChange={(e) => setReportContent(e.target.value)}
                            placeholder="Nhập nội dung báo cáo ca trực..."
                            rows={4}
                            className="resize-none"
                        />

                        {/* Điều kiện hiển thị nút bấm */}
                        {!hasReport ? (
                            <Button
                                onClick={handleCreate}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                            >
                                <Save className="w-4 h-4 mr-2" /> Gửi báo cáo
                            </Button>
                        ) : (
                            <div className="flex gap-3">
                                <Button
                                    onClick={() => setIsUpdateDialogOpen(true)}
                                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-white"
                                >
                                    <Pencil className="w-4 h-4 mr-2" /> Cập nhật
                                </Button>
                                <Button
                                    onClick={() => setIsDeleteDialogOpen(true)}
                                    variant="destructive"
                                    className="flex-1"
                                >
                                    <Trash2 className="w-4 h-4 mr-2" /> Xóa
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </CardContent>

            {/* Modal Xác nhận Cập nhật */}
            <AlertDialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận cập nhật</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn thay đổi nội dung báo cáo này không?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction onClick={handleUpdate} className="bg-amber-500 hover:bg-amber-600">
                            Đồng ý
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Modal Xác nhận Xóa */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
                        <AlertDialogDescription>
                            Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xóa báo cáo này?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                            Xóa ngay
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Card>
    )
}

export default Report