import React from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function TabEvent({ activeTab, eventId: eventIdProp }) {
    const navigate = useNavigate();
    const params = useParams();
    const currentId = eventIdProp ?? params.id ?? params.eventId;

    const tabs = [
        { key: "info", label: "Thông tin sự kiện", path: `/dashboard/events/view/${currentId}` },
        { key: "shift", label: "Phân công ca trực", path: `/dashboard/events/${currentId}/shifts` },
        { key: "attendance", label: "Quản lý đăng ký sự kiện", path: `/dashboard/events/${currentId}/attendance` },
        { key: "stats", label: "Thống kê", path: `/dashboard/events/${currentId}/stats` },
    ];

    return (
        <div className="border-b border-gray-200">
            <ul className="flex space-x-4 px-4 text-sm font-medium text-gray-600">
                {tabs.map((tab) => (
                    <li
                        key={tab.key}
                        onClick={() => navigate(tab.path)}
                        className={`cursor-pointer py-2 border-b-2 ${
                            activeTab === tab.key
                                ? "text-blue-600 border-blue-600"
                                : "border-transparent hover:text-blue-500 hover:border-blue-300"
                        }`}
                    >
                        {tab.label}
                    </li>
                ))}
            </ul>
        </div>
    );
}
