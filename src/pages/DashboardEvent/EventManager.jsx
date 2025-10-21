import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FileDown,
} from "lucide-react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { exportEventsToPDF } from "@/api/events";
import toast, { Toaster } from "react-hot-toast";

const BASE_URL = "http://localhost:8000/api";

// API lấy danh sách sự kiện
const fetchEvents = async (token, page = 1, perPage = 10) => {
  if (!token) throw new Error("Không tìm thấy token xác thực!");
  const response = await axios.get(`${BASE_URL}/events?page=${page}&per_page=${perPage}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export default function DashboardEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedEvents, setSelectedEvents] = useState([]);

  // --- Load danh sách sự kiện ---
  const loadEvents = async (page = 1) => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      toast.error("Vui lòng đăng nhập trước!");
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const response = await fetchEvents(token, page, perPage);
      let fetchedEvents = response.data || [];
      fetchedEvents.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      setEvents(fetchedEvents);
      setTotalPages(response.meta?.last_page || 1);
      setCurrentPage(page);
      toast.success("Tải danh sách sự kiện thành công!");
    } catch (error) {
      console.error("Lỗi khi tải danh sách sự kiện:", error);
      toast.error("Không thể tải danh sách sự kiện!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents(currentPage);
  }, [currentPage, navigate]);

  // --- Chọn sự kiện ---
  const toggleSelectEvent = (id) => {
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedEvents.length === events.length) {
      setSelectedEvents([]);
    } else {
      setSelectedEvents(events.map((e) => e.event_id || e.id));
    }
  };

  // --- Xuất PDF ---
  const handleExportPDF = async () => {
    if (selectedEvents.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 sự kiện để xuất PDF!");
      return;
    }
    try {
      toast.loading("Đang xuất PDF...");
      await exportEventsToPDF(selectedEvents);
      toast.dismiss();
      toast.success("Xuất file PDF thành công!");
    } catch (error) {
      console.error("Lỗi xuất PDF:", error);
      toast.dismiss();
      toast.error("Xuất PDF thất bại!");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Toast container */}
      <Toaster position="top-right" reverseOrder={false} />

      <div className="max-w-7xl mx-auto bg-white p-6 rounded-2xl shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-800">Quản lý sự kiện</h1>
          <div className="flex gap-3">
            <Button
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white"
              onClick={handleExportPDF}
            >
              <FileDown className="w-4 h-4" /> Xuất PDF
            </Button>
            <Link to="/dashboard/events/addevent">
              <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4" /> Thêm sự kiện mới
              </Button>
            </Link>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-gray-500 py-8">Đang tải dữ liệu...</p>
        ) : events.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Chưa có sự kiện nào.</p>
        ) : (
          <>
            <table className="w-full border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={selectedEvents.length === events.length}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Ảnh bìa</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Mã sự kiện</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Tiêu đề</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Địa điểm</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Thời gian bắt đầu</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Thời gian kết thúc</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600">Số người tối đa</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600">Loại sự kiện</th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => {
                  const id = event.event_id || event.id;
                  return (
                    <tr key={id} className="border-t hover:bg-gray-50 transition">
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={selectedEvents.includes(id)}
                          onChange={() => toggleSelectEvent(id)}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <img
                          src={
                            event.event_cover_image
                              ? `http://localhost:8000${event.event_cover_image}`
                              : "https://via.placeholder.com/100x60?text=No+Image"
                          }
                          alt={event.event_title}
                          className="w-[100px] h-[60px] object-cover rounded-md border"
                        />
                      </td>
                      <td className="px-4 py-3 text-sm">{event.event_code}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-700">
                        {event.event_title}
                      </td>
                      <td className="px-4 py-3 text-sm">{event.event_location}</td>
                      <td className="px-4 py-3 text-sm">
                        {new Date(event.event_start_time).toLocaleString("vi-VN")}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {new Date(event.event_end_time).toLocaleString("vi-VN")}
                      </td>
                      <td className="px-4 py-3 text-center text-sm">
                        {event.event_max_participants}
                      </td>
                      <td className="px-4 py-3 text-center text-sm">
                        {event.event_type === 1 ? (
                          <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-md">
                            Công khai
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-md">
                            Nội bộ
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-1 border-blue-500 text-blue-600 hover:bg-blue-50"
                          >
                            <Eye className="w-4 h-4" /> Xem
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-yellow-600 border-yellow-400 hover:bg-yellow-50"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 border-red-400 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="flex justify-end items-center mt-4 gap-2">
              <Button
                onClick={() => loadEvents(currentPage - 1)}
                disabled={currentPage === 1}
                variant="outline"
                size="sm"
              >
                <ChevronLeft className="w-4 h-4" /> Trước
              </Button>
              <span className="text-sm">
                {currentPage} / {totalPages}
              </span>
              <Button
                onClick={() => loadEvents(currentPage + 1)}
                disabled={currentPage === totalPages}
                variant="outline"
                size="sm"
              >
                Sau <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
