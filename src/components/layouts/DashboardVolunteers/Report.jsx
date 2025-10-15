import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ClipboardList } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
const Report = () => {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <ClipboardList className="w-5 h-5 text-blue-500" />
                    Báo cáo ca trực
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input placeholder="Nhập họ tên" />
                        <Input placeholder="Nhập MSSV/Mã cộng tác" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Select>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Chọn khoa" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="cntt">Công nghệ thông tin</SelectItem>
                                <SelectItem value="ktt">Kinh tế</SelectItem>
                                <SelectItem value="cn">Cơ khí - CN</SelectItem>
                            </SelectContent>
                        </Select>
                        <Input placeholder="Nhập lớp" />
                    </div>
                    <Textarea placeholder="Nhập nội dung báo cáo ca trực..." rows={4} />
                    <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                        Gửi báo cáo
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}

export default Report