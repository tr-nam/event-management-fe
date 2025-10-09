import React from "react";
import Overview from "@/components/layouts/DashboardVolunteers/Overview";
import Event from "@/components/layouts/DashboardVolunteers/Event";
import Attendance from "@/components/layouts/DashboardVolunteers/Attendance";
import Report from "@/components/layouts/DashboardVolunteers/Report";

const DashboardVolunteers = () => {
    return (
        <div className="space-y-8">
            {/* Tổng quan thống kê */}
            <Overview />

            {/* Sự kiện */}
            <Event />

            {/* Điểm danh & Check-out */}
            <Attendance />

            {/* Báo cáo ca trực */}
            <Report />
        </div>
    );
};

export default DashboardVolunteers;
