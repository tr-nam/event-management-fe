import React, {useEffect, useState} from "react";
import {Button} from "@/components/ui/button";
import {
    Plus,
    Eye,
    Edit,
    Trash2,
    ChevronLeft,
    ChevronRight,
    MoreVertical,
    FileDown,
} from "lucide-react";
import axios from "axios";
import {Link, useNavigate} from "react-router-dom";
import toast, {Toaster} from "react-hot-toast";
import {exportEventsToPDF} from "@/api/events";

const BASE_URL = import.meta.env.VITE_API_URL;

const fetchEvents = async (token, page = 1, perPage = 10) => {
    const response = await axios.get(`${BASE_URL}/events?page=${page}&per_page=${perPage}`, {
        headers: {Authorization: `Bearer ${token}`},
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
    const [openMenuId, setOpenMenuId] = useState(null);
    const [selectedEvents, setSelectedEvents] = useState([]);
    const [ search, setSearch ] = useState("")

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
            const fetched = response.data || [];
            fetched.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            setEvents(fetched);
            setTotalPages(response.meta?.last_page || 1);
            setCurrentPage(page);
        } catch (error) {
            console.error("Lỗi khi tải sự kiện:", error);
            toast.error("Không thể tải danh sách sự kiện!");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEvents(currentPage);
    }, [currentPage]);

    const toggleMenu = (id) => {
        setOpenMenuId(openMenuId === id ? null : id);
    };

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
    const fetchSearchResults = async (keyword, page = 1) => {
        const token = localStorage.getItem("authToken");
        if (!token) {
            toast.error("Vui lòng đăng nhập trước!");
            navigate("/login");
            return;
        }

        setLoading(true);
        try {
            const response = await axios.get(`${BASE_URL}/events`, {
                headers: { Authorization: `Bearer ${token}` },
                params: { page, per_page: perPage, keyword } // <-- thêm keyword ở đây
            });

            const fetched = response.data.data || [];
            fetched.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            setEvents(fetched);
            setTotalPages(response.data.meta?.last_page || 1);
            setCurrentPage(page);
        } catch (error) {
            console.error("Lỗi khi tìm kiếm sự kiện:", error);
            toast.error("Không thể tìm kiếm sự kiện!");
        } finally {
            setLoading(false);
        }
    };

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
    //xoa event
    const handleDeleteEvent = async (id) => {
        const token = localStorage.getItem("authToken");
        if (!token) {
            toast.error("Vui lòng đăng nhập trước!");
            navigate("/login");
            return;
        }

        if (!window.confirm("Bạn có chắc muốn xóa sự kiện này không?")) return;

        try {
            await axios.delete(`${BASE_URL}/events/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            toast.success("Xóa sự kiện thành công!");
            // Load lại danh sách
            loadEvents(currentPage);
        } catch (error) {
            console.error("Lỗi khi xóa sự kiện:", error);
            toast.error("Xóa sự kiện thất bại!");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <Toaster position="top-right" reverseOrder={false}/>
            <div className="max-w-7xl mx-auto bg-white p-6 rounded-2xl shadow-sm">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-semibold text-gray-800">Quản lý sự kiện</h1>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            placeholder="Tìm kiếm theo tên sự kiện..."
                            value={search}
                            onChange={(e) => {
                                const value = e.target.value;
                                setSearch(value);
                                setCurrentPage(1);

                                fetchSearchResults(value, 1); // gọi API tìm kiếm
                            }}
                            className="border px-4 py-2 rounded-md w-full md:w-72 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition duration-150"
                        />
                        <Button
                            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white"
                            onClick={handleExportPDF}
                        >
                            <FileDown className="w-4 h-4"/> Xuất PDF
                        </Button>
                        <Link to="/dashboard/events/addevent">
                            <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white">
                                <Plus className="w-4 h-4"/> Thêm sự kiện mới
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
                        <div className="overflow-x-visible">
                            <table
                                className="w-full border table-fixed border-gray-200 rounded-lg overflow-hidden text-sm">
                                <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-center">
                                        <input
                                            type="checkbox"
                                            checked={selectedEvents.length === events.length}
                                            onChange={toggleSelectAll}
                                        />
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600 w-[120px]">
                                        Ảnh bìa
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Mã sự kiện</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Tiêu đề</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Địa điểm</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Thời gian bắt đầu
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-600">Thời gian kết thúc
                                    </th>
                                    <th className="px-4 py-3 text-center font-semibold text-gray-600">Số người</th>
                                    <th className="px-4 py-3 text-center font-semibold text-gray-600">Loại</th>
                                    <th className="px-4 py-3 text-center font-semibold text-gray-600 w-[60px]">⋯</th>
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
                                                            ? event.event_cover_image.startsWith("http")
                                                            ? event.event_cover_image
                                                            :`${import.meta.env.VITE_API_ORIGIN}${event.event_cover_image}`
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
                                                    <span
                                                        className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-md">
                              Công khai
                            </span>
                                                ) : (
                                                    <span
                                                        className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-md">
                              Nội bộ
                            </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-center relative">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="border-gray-300 text-gray-700 hover:bg-gray-100"
                                                    onClick={() => toggleMenu(id)}
                                                >
                                                    <MoreVertical className="w-4 h-4"/>
                                                    {openMenuId === id && (
                                                        <div
                                                            className="absolute right-0 mt-2 w-[200px] bg-white border border-gray-200 rounded-lg shadow-lg z-[9999]">
                                                            {/* --- Nút X --- */}
                                                            <div
                                                                className="flex justify-between items-center px-3 py-2 border-b">
                                                                <span className="text-sm font-medium text-gray-700">Tùy chọn</span>
                                                                <button
                                                                    onClick={() => setOpenMenuId(null)}
                                                                    className="text-gray-500 hover:text-red-500 transition"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </div>

                                                            <button
                                                                className="flex items-center gap-2 w-full px-4 py-2 text-gray-700 hover:bg-gray-50 text-left"
                                                                onClick={() => navigate(`/dashboard/events/view/${id}`)}
                                                            >
                                                                <Eye className="w-4 h-4 text-blue-500"/> Thông tin sự
                                                                kiện
                                                            </button>
                                                            <button
                                                                className="flex items-center gap-2 w-full px-4 py-2 text-gray-700 hover:bg-gray-50 text-left"
                                                                onClick={() => navigate(`/dashboard/events/edit/${id}`)}
                                                            >
                                                                <Edit className="w-4 h-4 text-yellow-500"/> Chỉnh sửa sự
                                                                kiện
                                                            </button>
                                                            <button
                                                                className="flex items-center gap-2 w-full px-4 py-2 text-red-600 hover:bg-red-50 text-left"
                                                                onClick={() => handleDeleteEvent(id)}
                                                            >
                                                                <Trash2 className="w-4 h-4"/> Xóa sự kiện
                                                            </button>
                                                        </div>
                                                    )}

                                                </Button>


                                            </td>
                                        </tr>
                                    );
                                })}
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
                                <ChevronLeft className="w-4 h-4"/> Trước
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
                                Sau <ChevronRight className="w-4 h-4"/>
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
