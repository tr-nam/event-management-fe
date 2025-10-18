import React from "react";
import EventCard from "../../../components/layouts/Users/EventCard";

const RegisteredEventsTab = ({ data = [], onAction }) => (
  <div className="p-4 sm:p-6">
    <h3 className="text-xl font-bold mb-4 text-gray-800">Mã điểm danh của tôi</h3>
    {data.length === 0 ? (
      <div className="py-8 text-center text-gray-500">Bạn chưa đăng ký sự kiện nào.</div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {data.map((ev) => <EventCard key={ev.id || ev._id} event={ev} type="registered" onAction={onAction} />)}
      </div>
    )}
  </div>
);

export default RegisteredEventsTab;
