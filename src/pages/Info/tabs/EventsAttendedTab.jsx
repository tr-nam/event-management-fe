import React from "react";
import EventCard from "../../../components/layouts/Users/EventCard";

const EventsAttendedTab = ({ data = [] }) => (
  <div className="p-4 sm:p-6">
    <h3 className="text-xl font-bold mb-4 text-gray-800">Sự kiện đã tham gia</h3>
    {data.length === 0 ? (
      <div className="py-8 text-center text-gray-500">Bạn chưa tham gia sự kiện nào.</div>
    ) : (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {data.map((ev) => <EventCard key={ev.id || ev._id} event={ev} type="attended" />)}
      </div>
    )}
  </div>
);

export default EventsAttendedTab;
