import React, { useEffect, useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FileUp,
  MoreHorizontal,
  Loader2,
} from "lucide-react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const BASE_URL = "http://localhost:8000/api";
const API_URL = "http://localhost:8000";

/* ------------------ API CALLS ------------------ */
const fetchEvents = async (token, page = 1, perPage = 10) => {
  const response = await axios.get(`${BASE_URL}/events`, {
    headers: { Authorization: `Bearer ${token}` },
    params: { page, per_page: perPage, sort_by: "created_at", order: "desc" },
  });
  return response.data;
};

const deleteEventAPI = async (token, eventId) => {
  return await axios.delete(`${BASE_URL}/events/${eventId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

/* ------------------ COMPONENT ------------------ */
export default function DashboardEvents() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  /* -------- LOAD EVENTS -------- */
  const loadEvents = useCallback(
    async (page = 1) => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        toast.error("Vui lòng đăng nhập trước!");
        navigate("/login");
        return;
      }

      setLoading(true);
      try {
        const res = await fetchEvents(token, page, perPage);
        setEvents(res.data || []);
        setTotalPages(res.meta?.last_page || 1);
        setCurrentPage(page);
      } catch (err) {
        console.error(err);
        toast.error("Không thể tải danh sách sự kiện.");
      } finally {
        setLoading(false);
      }
    },
    [navigate, perPage]
  );

  useEffect(() => {
    loadEvents(currentPage);
  }, [currentPage, loadEvents]);

  /* -------- IMPORT FILE -------- */
  const handleImportClick = () => fileInputRef.current.click();

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const token = localStorage.getItem("authToken");
    const formData = new FormData();
    formData.append("file", file);

    try {
      setImporting(true);
      toast.info("Đang tải file lên...");
      const res = await axios.post(`${BASE_URL}/events/import`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.success) {
        toast.success("Import file thành công!");
        loadEvents(currentPage);
      } else {
        toast.error(res.data.message || "Import thất bại.");
      }
    } catch (err) {
      console.error("Lỗi khi import:", err);
      toast.error("Không thể import file. Vui lòng thử lại.");
    } finally {
      e.target.value = null;
      setImporting(false);
    }
  };

  /* -------- DELETE EVENT -------- */
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa sự kiện này?")) return;

    const token = localStorage.getItem("authToken");
    try {
      await deleteEventAPI(token, id);
      toast.success("Đã xóa sự kiện!");
      if (events.length === 1 && currentPage > 1) setCurrentPage(currentPage - 1);
      else loadEvents(currentPage);
    } catch (err) {
      console.error("Lỗi khi xóa:", err);
      toast.error("Không thể xóa sự kiện.");
    }
  };

  /* -------- HELPER -------- */
  const formatDateTime = (str) =>
    str
      ? new Date(str).toLocaleString("vi-VN", {
          dateStyle: "short",
          timeStyle: "short",
        })
      : "N/A";

  /* ------------------ UI ------------------ */
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto bg-white p-6 rounded-lg shadow-sm border">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-800">
            Quản lý sự kiện
          </h1>

          <div className="flex gap-2">
            {/* Hidden file input */}
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Import button */}
            <Button
              variant="outline"
              className="flex items-center gap-2"
              onClick={handleImportClick}
              disabled={importing}
            >
              {importing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Đang nhập...
                </>
              ) : (
                <>
                  <FileUp className="w-4 h-4" /> Nhập file
                </>
              )}
            </Button>

            {/* Add Event */}
            <Link to="/dashboard/events/addevent">
              <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4" /> Tạo sự kiện
              </Button>
            </Link>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50 text-sm font-semibold text-gray-600">
              <tr>
                <th className="px-4 py-3 text-left">Ảnh bìa</th>
                <th className="px-4 py-3 text-left">Tiêu đề</th>
                <th className="px-4 py-3 text-left">Địa điểm</th>
                <th className="px-4 py-3 text-left">Thời gian</th>
                <th className="px-4 py-3 text-center">SL tối đa</th>
                <th className="px-4 py-3 text-center">Loại</th>
                <th className="px-4 py-3 text-center">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-gray-500">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-gray-500">
                    Chưa có sự kiện nào.
                  </td>
                </tr>
              ) : (
                events.map((ev) => (
                  <tr
                    key={ev.event_id || ev.id}
                    className="border-b hover:bg-gray-50 transition-colors"
                  >
                    <td className="p-4">
                      <img
                        src={
                          ev.event_cover_image
                            ? `${API_URL}${ev.event_cover_image}`
                            : "https://via.placeholder.com/100x60?text=No+Image"
                        }
                        alt={ev.event_title}
                        className="w-[100px] h-[60px] object-cover rounded-md border"
                      />
                    </td>

                    <td className="p-4 align-top">
                      <div className="font-medium text-gray-800">
                        {ev.event_title}
                      </div>
                      <div className="text-xs text-gray-500">
                        {ev.event_code}
                      </div>
                    </td>

                    <td className="p-4 align-top text-sm">
                      {ev.event_location}
                    </td>

                    <td className="p-4 align-top text-sm">
                      <div>BĐ: {formatDateTime(ev.event_start_time)}</div>
                      <div>KT: {formatDateTime(ev.event_end_time)}</div>
                    </td>

                    <td className="p-4 align-top text-center text-sm">
                      {ev.event_max_participants}
                    </td>

                    <td className="p-4 align-top text-center">
                      <Badge
                        variant="outline"
                        className={
                          ev.event_type === 1
                            ? "text-green-700 border-green-300"
                            : "text-yellow-700 border-yellow-300"
                        }
                      >
                        {ev.event_type === 1 ? "Công khai" : "Nội bộ"}
                      </Badge>
                    </td>

                    <td className="p-4 align-top text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Hành động</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild>
                            <Link
                              to={`/event/${ev.event_id}`}
                              className="flex items-center gap-2 cursor-pointer"
                            >
                              <Eye className="w-4 h-4" /> Xem (Public)
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link
                              to={`/dashboard/events/edit/${ev.event_id}`}
                              className="flex items-center gap-2 cursor-pointer"
                            >
                              <Edit className="w-4 h-4" /> Chỉnh sửa
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="flex items-center gap-2 text-red-600 cursor-pointer"
                            onClick={() => handleDelete(ev.event_id)}
                          >
                            <Trash2 className="w-4 h-4" /> Xóa sự kiện
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && events.length > 0 && (
          <div className="flex justify-end items-center mt-4 gap-2">
            <Button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              variant="outline"
              size="sm"
            >
              <ChevronLeft className="w-4 h-4" /> Trước
            </Button>
            <span className="text-sm font-medium">
              Trang {currentPage} / {totalPages}
            </span>
            <Button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              variant="outline"
              size="sm"
            >
              Sau <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
