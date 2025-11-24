import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClipboardList } from "lucide-react";
const Overview = ({ stats }) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <ClipboardList className="w-5 h-5 text-blue-500" />
                    Tổng quan thống kê
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col items-center justify-center bg-blue-50 rounded-lg p-4">
                        <span className="text-2xl font-semibold text-blue-600">{stats?.total_registrations}</span>
                        <span className="text-gray-600 text-sm">Đăng ký sự kiện</span>
                    </div>
                    <div className="flex flex-col items-center justify-center bg-green-50 rounded-lg p-4">
                        <span className="text-2xl font-semibold text-green-600">{stats?.total_check_in}</span>
                        <span className="text-gray-600 text-sm">Đã check-in</span>
                    </div>
                    <div className="flex flex-col items-center justify-center bg-orange-50 rounded-lg p-4">
                        <span className="text-2xl font-semibold text-orange-600">{stats?.total_check_out}</span>
                        <span className="text-gray-600 text-sm">Đã check-out</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

export default Overview