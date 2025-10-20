import { Building2, Calendar, ClipboardPlus, Users } from 'lucide-react';
import React from 'react'
import { NavLink } from 'react-router-dom';

const menuItems = [
  { id: 1, label: "Lịch ca trực", icon: <Calendar />, path: "/lich" },
  { id: 2, label: "Sự kiện", icon: <Building2 />, path: "/dashboard/events" },
  { id: 4, label: "Báo cáo ca trực", icon: <ClipboardPlus />, path: "/baocao" },
  { id: 5, label: "Banner", icon: <ClipboardPlus />, path: "/dashboard/banners" },
  { id: 6, label: "Thông báo", icon: <ClipboardPlus />, path: "/dashboard/notification" },
  { id: 1, label: 'Lịch ca trực', icon: <Calendar />, path: "/lich" },
  { id: 2, label: 'Sự kiện', icon: <Building2 />, path: "/sukien" },
  { id: 3, label: 'Báo cáo ca trực', icon: <ClipboardPlus />, path: "/baocao" },
  { id: 4, label: 'Tình nguyện viên', icon: <Users />, path: "/dashboard/volunteers" },
];
const Sidebar = () => {
  return (
    <div className="w-64 h-screen bg-white border-r">
      <ul className="flex flex-col mt-4">
        {menuItems.map((item) => (
          <li key={item.id} className="mb-1">
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 cursor-pointer rounded-r-lg 
                                ${isActive
                  ? "bg-blue-100 text-blue-600 font-semibold"
                  : "text-gray-600 hover:bg-gray-100"
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;
