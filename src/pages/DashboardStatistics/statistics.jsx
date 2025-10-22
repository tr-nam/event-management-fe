// src/pages/StatisticsPage.jsx
import React, { useState, useEffect } from "react";
import { fetchAllEvents } from "@/api/events"; 
import { getEventStatistics } from "@/api/Statistics/statistics"; 

function StatisticsPage() {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [data, setData] = useState(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);

  // 1️⃣ Lấy danh sách sự kiện
  useEffect(() => {
    const fetchEvents = async () => {
      setIsLoadingEvents(true);
      try {
        const res = await fetchAllEvents({ per_page: 999 });
        if (res && Array.isArray(res.items)) {
          setEvents(res.items);
        } else {
          console.error("Lỗi dữ liệu sự kiện không hợp lệ:", res);
          setEvents([]);
        }
      } catch (err) {
        console.error("Lỗi tải danh sách sự kiện:", err);
        setEvents([]);
      }
      setIsLoadingEvents(false);
    };
    fetchEvents();
  }, []);

  // 2️⃣ Lấy thống kê theo sự kiện
  useEffect(() => {
    const fetchData = async () => {
      if (!selectedEventId) {
        setData(null);
        return;
      }
      setIsLoadingStats(true);
      try {
        const res = await getEventStatistics(selectedEventId);
        if (res && typeof res === "object" && res.hasOwnProperty("total_registered")) {
          setData(res);
        } else {
          console.error("Lỗi dữ liệu thống kê không hợp lệ:", res);
          setData(null);
        }
      } catch (err) {
        console.error("Lỗi tải thống kê:", err);
        setData(null);
      } finally {
        setIsLoadingStats(false);
      }
    };
    fetchData();
  }, [selectedEventId]);

  // 3️⃣ Khi chọn sự kiện
  const handleEventChange = (e) => {
    setSelectedEventId(e.target.value);
  };

  // --- Giao diện ---
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Bảng điều khiển thống kê</h1>

      {/* --- Dropdown chọn sự kiện --- */}
      <div className="mb-6 max-w-md">
        <label
          htmlFor="event-select"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          Chọn sự kiện để xem thống kê:
        </label>
        <select
          id="event-select"
          value={selectedEventId}
          onChange={handleEventChange}
          disabled={isLoadingEvents || events.length === 0}
          className="block w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">
            {isLoadingEvents
              ? "Đang tải sự kiện..."
              : events.length === 0
              ? "Không có sự kiện"
              : "-- Vui lòng chọn --"}
          </option>
          {events.map((event) => (
            <option key={event.event_id} value={event.event_id}>
              {event.event_title}
            </option>
          ))}
        </select>
      </div>

      {/* --- Hiển thị thống kê --- */}
      <div>
        {isLoadingStats && (
          <div className="p-4 border rounded-xl shadow-sm bg-white w-64">
            <p className="text-gray-500">Đang tải số liệu...</p>
          </div>
        )}

        {!selectedEventId && !isLoadingStats && (
          <div className="p-4 border rounded-xl shadow-sm bg-white w-64">
            <p className="text-gray-500">
              Hãy chọn một sự kiện từ danh sách trên để xem thống kê.
            </p>
          </div>
        )}

        {selectedEventId && !isLoadingStats && data && (
          <div className="p-4 border rounded-xl shadow-sm bg-white w-64">
            <h2 className="font-bold text-lg mb-2 text-blue-600">Thống kê sự kiện</h2>
            <p>📋 Đăng ký: <b>{data.total_registered}</b></p>
            <p>✅ Tham gia: <b>{data.total_checked_in}</b></p>
            <p>🎯 Hoàn thành: <b>{data.completion_rate}%</b></p>
          </div>
        )}

        {selectedEventId && !isLoadingStats && !data && (
          <div className="p-4 border rounded-xl shadow-sm bg-white w-64 text-red-600">
            <p>Lỗi: Không thể tải dữ liệu thống kê cho sự kiện này.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default StatisticsPage;
