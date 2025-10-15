import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCheck } from "lucide-react";
import { useNavigate } from 'react-router-dom';
const Attendance = () => {
    const navigate = useNavigate();

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <UserCheck className="w-5 h-5 text-blue-500" />
                    Điểm danh & Check-out
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Button
                        className="bg-blue-600 hover:bg-blue-700 text-white py-6"
                        onClick={() => navigate('/dashboard/volunteers/checkin')}
                    >
                        Điểm danh người tham gia
                    </Button>
                    <Button
                        className="bg-green-600 hover:bg-green-700 text-white py-6"
                        onClick={() => navigate('/dashboard/volunteers/checkout')}
                    >
                        Hiển thị QR Check-out
                    </Button>
                    <Button className="bg-gray-400 hover:bg-gray-500 text-white py-6">
                        Nhập điểm danh thủ công
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

export default Attendance