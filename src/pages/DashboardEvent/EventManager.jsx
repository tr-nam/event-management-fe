import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
} from "lucide-react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const BASE_URL = "http://localhost:8000/api";

const fetchEvents = async (token, page = 1, perPage = 10) => {
  if (!token) throw new Error("Không tìm thấy token xác thực!");
  const response = await axios.get(`${BASE_URL}/events?page=${page}&per_page=${perPage}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data; // { success, data, meta, message }
};

export default function DashboardEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [openMenuId, setOpenMenuId] = useState(null); // menu ⋯ đang mở

  const loadEvents = async (page = 1) => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      alert("Vui lòng đăng nhập trước!");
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
    } catch (error) {
      console.error("Lỗi khi tải danh sách sự kiện:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents(currentPage);
  }, [currentPage, navigate]);

  const toggleMenu = (id) => {
    setOpenMenuId(openMenuId === id ? null : id);
  };

  return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-7xl mx-auto bg-white p-6 rounded-2xl shadow-sm">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-semibold text-gray-800">Quản lý sự kiện</h1>
            <Link to="/dashboard/events/addevent">
              <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4" /> Thêm sự kiện mới
              </Button>
            </Link>
          </div>

          {/* Table */}
          {loading ? (
              <p className="text-center text-gray-500 py-8">Đang tải dữ liệu...</p>
          ) : events.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Chưa có sự kiện nào.</p>
          ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full border table-fixed border-gray-200 rounded-lg overflow-hidden text-sm">
                    <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600 w-[120px]">
                        Ảnh bìa
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600 w-[120px]">
                        Mã sự kiện
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600 w-[110px]">
                        Tiêu đề
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600 w-[160px]">
                        Địa điểm
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600 w-[160px]">
                        Thời gian bắt đầu
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-600 w-[160px]">
                        Thời gian kết thúc
                      </th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600 w-[100px]">
                        Số người
                      </th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600 w-[100px]">
                        Loại
                      </th>
                      <th className="px-4 py-3 text-center font-semibold text-gray-600 w-[60px]">
                        ...
                      </th>
                    </tr>
                    </thead>

                    <tbody>
                    {events.map((event) => (
                        <tr
                            key={event.event_id || event.id}
                            className="border-t hover:bg-gray-50 transition"
                        >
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

                          <td className="px-4 py-3 break-words">{event.event_code}</td>
                          <td className="px-4 py-3 break-words font-medium text-gray-800">
                            {event.event_title}
                          </td>
                          <td className="px-4 py-3 break-words">{event.event_location}</td>
                          <td className="px-4 py-3">
                            {new Date(event.event_start_time).toLocaleString("vi-VN")}
                          </td>
                          <td className="px-4 py-3">
                            {new Date(event.event_end_time).toLocaleString("vi-VN")}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {event.event_max_participants}
                          </td>
                          <td className="px-4 py-3 text-center">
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

                          {/* Nút ⋯ hành động */}
                          <td className="px-4 py-3 text-center relative">
                            <Button
                                variant="outline"
                                size="sm"
                                className="border-gray-300 text-gray-700 hover:bg-gray-100"
                                onClick={() => toggleMenu(event.event_id)}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </Button>

                            {openMenuId === event.event_id && (
                                <div className="absolute right-0 mt-2 w-[180px] bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                                  <button
                                      className="flex items-center gap-2 w-full px-4 py-2 text-gray-700 hover:bg-gray-50 text-left"
                                      onClick={() =>
                                          navigate(`/dashboard/events/view/${event.event_id}`)
                                      }
                                  >
                                    <Eye className="w-4 h-4 text-blue-500" /> Thông tin sự kiện
                                  </button>
                                  <button
                                      className="flex items-center gap-2 w-full px-4 py-2 text-gray-700 hover:bg-gray-50 text-left"
                                      onClick={() =>
                                          navigate(`/dashboard/events/edit/${event.event_id}`)
                                      }
                                  >
                                    <Edit className="w-4 h-4 text-yellow-500" /> Chỉnh sửa sự kiện
                                  </button>
                                  <button
                                      className="flex items-center gap-2 w-full px-4 py-2 text-red-600 hover:bg-red-50 text-left"
                                      onClick={() =>
                                          console.log("Xóa sự kiện:", event.event_id)
                                      }
                                  >
                                    <Trash2 className="w-4 h-4" /> Xóa sự kiện
                                  </button>
                                </div>
                            )}
                          </td>
                        </tr>
                    ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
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
