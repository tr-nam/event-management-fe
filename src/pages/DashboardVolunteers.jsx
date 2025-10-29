import React, { useState } from "react";
import Overview from "@/components/layouts/DashboardVolunteers/Overview";
import Event from "@/components/layouts/DashboardVolunteers/Event";
import Attendance from "@/components/layouts/DashboardVolunteers/Attendance";
import Report from "@/components/layouts/DashboardVolunteers/Report";
import { getCurrentSession, getEvent, getStats } from "@/api/Volunteers/dashboard";

const DashboardVolunteers = () => {
    const [session, setSession] = useState(null);
    const [event, setEvent] = useState(null);
    const [stats, setStats] = useState(null);
    useState(() => {
        try {
            const fetchCurrentSession = async () => {
                const response = await getCurrentSession();
                console.log("Current Session:", response.data);
                setSession(response.data.data);
                fetchEventById(response.data.data.event_id);
                fetchEventStats(response.data.data.event_id);
            };
            const fetchEventById = async (eventId) => {
                const response = await getEvent(eventId);
                console.log("Event Details:", response.data);
                setEvent(response.data.data);
            }
            const fetchEventStats = async (eventId) => {
                const response = await getStats(eventId);
                console.log("Event Stats:", response.data);
                setStats(response.data.data);
            }
            fetchCurrentSession();
        } catch (error) {
            console.error(error.message);

        }
    }, []);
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
        </div>
    );
};

export default DashboardVolunteers;
