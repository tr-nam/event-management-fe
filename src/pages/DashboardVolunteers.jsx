import React, { useState, useEffect } from "react";
import Overview from "@/components/layouts/DashboardVolunteers/Overview";
import Event from "@/components/layouts/DashboardVolunteers/Event";
import Attendance from "@/components/layouts/DashboardVolunteers/Attendance";
import Report from "@/components/layouts/DashboardVolunteers/Report";
import { getCurrentSession, getEvent, getStats } from "@/api/Volunteers/dashboard";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Megaphone } from "lucide-react";

const DashboardVolunteers = () => {
    const [session, setSession] = useState(null);
    const [event, setEvent] = useState(null);
    const [stats, setStats] = useState(null);
    const [notification, setNotification] = useState({ success: null, message: "", isInitialized: false, });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const sessionRes = await getCurrentSession();

                if (sessionRes.data.success) {
                    const sessionData = sessionRes.data.data;
                    setSession(sessionData);

                    const eventRes = await getEvent(sessionData.event_id);
                    setEvent(eventRes.data.data);

                    const statsRes = await getStats(sessionData.event_id);
                    setStats(statsRes.data.data);
                }

                // Set notification
                setNotification({
                    success: sessionRes.data.success,
                    message: sessionRes.data.message,
                    isInitialized: true,
                });

            } catch (error) {
                console.error(error);
                setNotification({
                    success: false,
                    message: "Lỗi khi tải dữ liệu",
                    isInitialized: true,
                });
            }
        };
        fetchData();
    }, []);

    const closeNotification = () => setNotification({ success: null, message: "" });

    return (
        <div className="space-y-8">
            {/* Tổng quan thống kê */}
            <Overview stats={stats} />

            {/* Sự kiện */}
            <Event event={event} session={session} />

            {/* Điểm danh & Check-out */}
            <Attendance session={session} />

            {/* Báo cáo ca trực */}
            <Report />

            {/* Thông báo */}
            <AlertDialog
                open={notification.isInitialized && notification.success === false}
                onOpenChange={() =>
                    setNotification({ success: null, message: "", isInitialized: true })
                }
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className={"flex items-center gap-2 text-red-500"}>
                            <Megaphone /> Thông Báo
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {notification.message}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogAction onClick={closeNotification}>
                            Đóng
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default DashboardVolunteers;
