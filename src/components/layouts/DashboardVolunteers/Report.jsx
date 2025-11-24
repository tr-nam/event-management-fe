import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ClipboardList } from "lucide-react";
import { reportShift } from '@/api/Volunteers/dashboard';
import { toast } from 'react-toastify';

const Report = () => {
    const [reportContent, setReportContent] = React.useState("")
    const handleReportSubmit = async () => {
        const trimmedContent = reportContent.trim();
        if (!trimmedContent) {
            toast.error("Vui lòng nhập nội dung báo cáo!");
            return;
        }
        if (trimmedContent.length < 10) {
            toast.error("Nội dung báo cáo quá ngắn!");
            return;
        }
        if (trimmedContent.length > 1000) {
            toast.error("Nội dung báo cáo quá dài!");
            return;
        }
        try {
            const response = await reportShift({ content: trimmedContent });
            if (response.data.success) {
                toast.success("Báo cáo ca trực thành công!");
                setReportContent("");
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error("Error submitting report:", error);
            toast.error("Có lỗi xảy ra khi gửi báo cáo.");
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <ClipboardList className="w-5 h-5 text-blue-500" />
                    Báo cáo ca trực
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <Textarea
                    value={reportContent}
                    onChange={(e) => setReportContent(e.target.value)}
                    placeholder="Nhập nội dung báo cáo ca trực..."
                    rows={4}
                />
                <Button
                    onClick={handleReportSubmit}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                    Gửi báo cáo
                </Button>
            </CardContent>
        </Card>
    )
}

export default Report