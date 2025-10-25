// src/pages/lich.jsx
import React from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

export default function Lich() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Lịch sự kiện</h1>
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        editable={true}
        selectable={true}
        events={[
          { title: "Meeting", start: new Date() },
          { title: "Demo", start: "2025-10-22" },
        ]}
      />
    </div>
  );
}
