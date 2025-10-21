import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";
const Event = () => {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <Calendar className="w-5 h-5 text-blue-500" />
                    Sự kiện
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col sm:flex-row gap-4">
                    <img
                        src="https://via.placeholder.com/180x100"
                        alt="event"
                        className="rounded-lg w-44 h-28 object-cover"
                    />
                    <div>
                        <h3 className="text-base font-semibold text-gray-800">
                            Hội thảo Công nghệ và Đổi mới sáng tạo 2024
                        </h3>
                        <p className="text-sm text-gray-500">15/12/2024 - 16/12/2024</p>
                        <p className="text-sm text-gray-600 mt-1">Hội trường lớn, Tòa nhà A</p>
                        <p className="text-sm text-gray-500 mt-2">
                            Hội thảo tập trung vào các xu hướng công nghệ mới, khởi nghiệp và đổi mới sáng tạo trong môi trường đại học.
                        </p>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

export default Event