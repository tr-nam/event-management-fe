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
import Manual from '@/components/layouts/DashboardVolunteers/Manual';

const Attendance = ({ session }) => {
    const [open, setOpen] = React.useState(false);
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
                        <DialogTrigger className="bg-blue-600 text-white rounded-md py-4 px-4 hover:bg-blue-700 
                            disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
                            disabled={!session}
                        >
                            Điểm danh người tham gia
                        </DialogTrigger>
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
                        <DialogTrigger className="bg-green-600 hover:bg-green-700 text-white rounded-md py-4
                            disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-green-600"
                            disabled={!session}>
                            Hiển thị QR Check-out
                        </DialogTrigger>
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
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger className="bg-gray-400 hover:bg-gray-500 text-white rounded-md py-4
                            disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-400"
                            disabled={!session}>
                            Nhập điểm danh thủ công
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Điểm danh thủ công</DialogTitle>
                                <DialogDescription>
                                    Sử dụng mã sinh viên để điểm danh sự kiện.
                                </DialogDescription>
                                <Manual onClose={() => setOpen(false)} />
                            </DialogHeader>
                            <DialogClose asChild>
                                <Button variant="outline">Đóng</Button>
                            </DialogClose>
                        </DialogContent>
                    </Dialog>
                </div>
            </CardContent>
        </Card>
    )
}

export default Attendance