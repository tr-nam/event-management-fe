import React, { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import { fetchAllEvents } from "@/api/events"; // LẤY API THẬT

export default function Lich() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Check màn hình mobile
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };

    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ===============================
  // ⭐ LẤY DỮ LIỆU THẬT TỪ API
  // ===============================
  useEffect(() => {
    const loadEvents = async () => {
      try {
        const { items } = await fetchAllEvents({
          per_page: 100,
          order_by: "event_start_time",
          order_dir: "asc",
        });

        const formatted = items.map((e) => ({
          id: e.event_id,
          title: e.event_title || "Sự kiện không tên",
          start: e.event_start_time,
          end: e.event_end_time,
          backgroundColor: "#3b82f6",
          borderColor: "#2563eb",
          textColor: "#fff",
        }));

        setEvents(formatted);
      } catch (error) {
        console.error("❌ Lỗi khi tải sự kiện:", error);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, []);

  return (
    <div className="flex flex-col items-center px-4 py-6 sm:px-6 lg:px-12">

      <div className="w-full max-w-5xl text-center mb-6">
        <h1 className="text-3xl sm:text-4xl font-bold text-blue-600 mb-2">
          📅 Lịch Sự Kiện
        </h1>
        <p className="text-gray-500">
          Xem nhanh các sự kiện sắp diễn ra và tham gia cùng chúng tôi!
        </p>
      </div>

      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-lg p-4 sm:p-6">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-blue-500 border-solid"></div>
          </div>
        ) : (
          <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin, listPlugin]}
            initialView={isMobile ? "listWeek" : "dayGridMonth"}
            locale="vi"
            editable={false}
            selectable={true}
            events={events}

            eventClick={(info) => {
              window.location.href = `/event/${info.event.id}`;
            }}

            buttonText={{
              today: "Hôm nay",
              month: "Tháng",
              week: "Tuần",
              day: "Ngày",
              listWeek: "DS Tuần",
              listDay: "DS Ngày",
            }}

            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: isMobile
                ? "listWeek,listDay"
                : "dayGridMonth,dayGridWeek,dayGridDay,listWeek",
            }}

            height="80vh"
            dayMaxEvents={true}
            dayMaxEventRows={2}
          />
        )}
      </div>
    </div>
  );
}
