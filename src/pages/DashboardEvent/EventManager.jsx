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
        <div className="min-h-screen bg-gray-100 p-4 md:p-6">
            <Toaster position="top-right" reverseOrder={false} />
            <div className="max-w-7xl mx-auto bg-white p-4 md:p-6 rounded-2xl shadow-sm">

                {/* Header + Search + Buttons */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-3">
                    <h1 className="text-2xl font-semibold text-gray-800">Quản lý sự kiện</h1>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3 w-full md:w-auto flex-wrap">
                        <input
                            type="text"
                            placeholder="Tìm kiếm theo tên sự kiện..."
                            value={search}
                            onChange={(e) => {
                                const value = e.target.value;
                                setSearch(value);
                                setCurrentPage(1);
                                fetchSearchResults(value, 1);
                            }}
                            className="border px-4 py-2 rounded-md w-full sm:w-72 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition duration-150"
                        />
                        <div className="flex gap-2 flex-wrap">
                            <Button className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white" onClick={handleExportPDF}>
                                <FileDown className="w-4 h-4" /> Xuất PDF
                            </Button>
                            <Link to="/dashboard/events/addevent">
                                <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white">
                                    <Plus className="w-4 h-4" /> Thêm sự kiện mới
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Nội dung */}
                {loading ? (
                    <p className="text-center text-gray-500 py-8">Đang tải dữ liệu...</p>
                ) : events.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Chưa có sự kiện nào.</p>
                ) : (
                    <>
                        {/* Table scroll ngang trên mobile */}
                        <div className=" overflow-visible">
                            <table className="min-w-[600px] md:min-w-full w-full border table-fixed border-gray-200 rounded-lg text-sm">
                                <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-center p-0">
                                        <input
                                            type="checkbox"
                                            className="w-4 h-4 m-auto block"
                                            checked={selectedEvents.length === events.length}
                                            onChange={toggleSelectAll}
                                        />
                                    </th>
                                    <th className="text-left w-[100px] p-1">Ảnh bìa</th>
                                    <th className="text-left hidden sm:table-cell p-1">Mã sự kiện</th>
                                    <th className="text-left p-1">Tiêu đề</th>
                                    <th className="text-left hidden md:table-cell p-1">Địa điểm</th>
                                    <th className="text-left hidden md:table-cell p-1">Bắt đầu</th>
                                    <th className="text-left hidden md:table-cell p-1">Kết thúc</th>
                                    <th className="text-center hidden lg:table-cell p-1">Số người</th>
                                    <th className="text-center hidden lg:table-cell p-1">Loại</th>
                                    <th className="text-center w-[60px] p-0">⋯</th>
                                </tr>
                                </thead>
                                <tbody>
                                {events.map((event) => {
                                    const id = event.event_id || event.id;
                                    return (
                                        <tr key={id} className="border-t hover:bg-gray-50 transition align-top">
                                            {/* Checkbox */}
                                            <td className="text-center p-0">
                                                <input
                                                    type="checkbox"
                                                    className="w-4 h-4 m-auto block mt-6 "
                                                    checked={selectedEvents.includes(id)}
                                                    onChange={() => toggleSelectEvent(id)}
                                                />
                                            </td>

                                            {/* Ảnh bìa */}
                                            <td className="p-1">
                                                <img
                                                    src={
                                                        event.event_cover_image
                                                            ? event.event_cover_image.startsWith("http")
                                                                ? event.event_cover_image
                                                                : `${import.meta.env.VITE_API_ORIGIN}${event.event_cover_image}`
                                                            : "https://via.placeholder.com/100x60?text=No+Image"
                                                    }
                                                    alt={event.event_title}
                                                    className="w-[100px] h-[60px] object-cover rounded-md border"
                                                />
                                            </td>

                                            {/* Mã sự kiện */}
                                            <td className="p-1 break-words hidden sm:table-cell">{event.event_code}</td>

                                            {/* Tiêu đề */}
                                            <td className="p-1 break-words font-medium text-gray-800">{event.event_title}</td>

                                            {/* Địa điểm */}
                                            <td className="p-1 break-words hidden md:table-cell">{event.event_location}</td>

                                            {/* Thời gian */}
                                            <td className="p-1 hidden md:table-cell">{new Date(event.event_start_time).toLocaleString("vi-VN")}</td>
                                            <td className="p-1 hidden md:table-cell">{new Date(event.event_end_time).toLocaleString("vi-VN")}</td>

                                            {/* Số người */}
                                            <td className="p-1 text-center hidden lg:table-cell">{event.event_max_participants}</td>

                                            {/* Loại */}
                                            <td className="p-1 text-center hidden lg:table-cell">
                                                {event.event_type === 1 ? (
                                                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-md">Công khai</span>
                                                ) : (
                                                    <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-md">Nội bộ</span>
                                                )}
                                            </td>

                                            {/* Menu ⋯ */}
                                            <td className="text-center p-0 relative">
                                                <div className="relative inline-block">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="border-gray-300 text-gray-700 hover:bg-gray-100 mt-4"
                                                        onClick={() => toggleMenu(id)}
                                                    >
                                                        <MoreVertical className="w-4 h-4" />
                                                    </Button>

                                                    {openMenuId === id && (
                                                        <div className="absolute right-0 w-[200px] bg-white border border-gray-200 rounded-lg shadow-lg z-[50]">
                                                            <div className="flex justify-between items-center px-3 py-2 border-b">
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
                                                                <Eye className="w-4 h-4 text-blue-500" /> Thông tin
                                                            </button>

                                                            <button
                                                                className="flex items-center gap-2 w-full px-4 py-2 text-gray-700 hover:bg-gray-50 text-left"
                                                                onClick={() => navigate(`/dashboard/events/edit/${id}`)}
                                                            >
                                                                <Edit className="w-4 h-4 text-yellow-500" /> Chỉnh sửa
                                                            </button>

                                                            <button
                                                                className="flex items-center gap-2 w-full px-4 py-2 text-red-600 hover:bg-red-50 text-left"
                                                                onClick={() => handleDeleteEvent(id)}
                                                            >
                                                                <Trash2 className="w-4 h-4" /> Xóa
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex justify-end items-center mt-4 gap-2 flex-wrap">
                            <Button
                                onClick={() => loadEvents(currentPage - 1)}
                                disabled={currentPage === 1}
                                variant="outline"
                                size="sm"
                            >
                                <ChevronLeft className="w-4 h-4" /> Trước
                            </Button>
                            <span className="text-sm">{currentPage} / {totalPages}</span>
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
