import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, UserCheck } from "lucide-react";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import CheckIn from '@/components/layouts/DashboardVolunteers/CheckIn';
import CheckOut from '@/components/layouts/DashboardVolunteers/CheckOut';

const Attendance = ({ session }) => {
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
                    <Dialog>
                        <DialogTrigger className="bg-blue-600 hover:bg-blue-700 text-white rounded-md">Điểm danh người tham gia</DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Quét điểm danh</DialogTitle>
                                <DialogDescription>
                                    Quét mã QR để điểm danh người tham gia sự kiện.
                                </DialogDescription>
                                <CheckIn />
                            </DialogHeader>
                            <DialogClose asChild>
                                <Button variant="outline">Đóng</Button>
                            </DialogClose>
                        </DialogContent>
                    </Dialog>
                    <Dialog>
                        <DialogTrigger className="bg-green-600 hover:bg-green-700 text-white rounded-md">Hiển thị QR Check-out</DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Mã Check-Out Sự Kiện</DialogTitle>
                                <DialogDescription>
                                    Sử dụng mã QR này để Check-out khi kết thúc sự kiện.
                                </DialogDescription>
                                <CheckOut sessionId={session?.sess_id} />
                            </DialogHeader>
                            <DialogClose asChild>
                                <Button variant="outline">Đóng</Button>
                            </DialogClose>
                        </DialogContent>
                    </Dialog>
                    <Button className="bg-gray-400 hover:bg-gray-500 text-white py-6">
                        Nhập điểm danh thủ công
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

export default Attendance