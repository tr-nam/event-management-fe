// src/pages/DashboardSemester/SemesterManager.jsx
import React, { useEffect, useState, useCallback } from "react";
import SemesterAPI from "@/api/Semester/semester";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Pencil, Trash } from "lucide-react";

// Helper để định dạng ngày
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return "Invalid Date";
  }
};

// Helper để hiển thị trạng thái
const getStatusText = (status) => {
  switch (status) {
    case 0: return "Đã qua";
    case 1: return "Hiện tại";
    case 2: return "Sắp tới";
    default: return "Khác";
  }
};

export default function SemesterManager() {
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchSemesters = useCallback(async () => {
    setLoading(true);
    try {
      const res = await SemesterAPI.getSemesters();
      const data = res?.data || res || [];
      if (Array.isArray(data)) {
        setSemesters(data);
      } else {
        console.error("Dữ liệu học kỳ không hợp lệ:", res);
        setSemesters([]);
        toast.error("Dữ liệu học kỳ trả về không đúng định dạng.");
      }
    } catch (error) {
      console.error("Lỗi tải danh sách học kỳ:", error);
      toast.error("Không thể tải danh sách học kỳ. Vui lòng thử lại.");
      setSemesters([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSemesters();
  }, [fetchSemesters]);

  const handleDelete = (id) => {
    toast((t) => (
      <div className="flex flex-col gap-2 p-2 font-sans">
        <span className="font-medium">Xác nhận xóa</span>
        <span>Bạn có chắc muốn xóa học kỳ này? Hành động này không thể hoàn tác.</span>
        <div className="flex justify-end gap-2 mt-2">
          <button
            className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm font-medium"
            onClick={() => toast.dismiss(t.id)}
          >
            Hủy
          </button>
          <button
            className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium"
            onClick={async () => {
              toast.dismiss(t.id);
              const toastId = toast.loading("Đang xóa học kỳ...");
              try {
                const res = await SemesterAPI.deleteSemester(id);
                if (res.success !== false) {
                  toast.success("Xóa học kỳ thành công!", { id: toastId });
                  fetchSemesters();
                } else {
                  toast.error(res.message || "Xóa thất bại. Học kỳ có thể đang được sử dụng.", { id: toastId });
                }
              } catch (err) {
                console.error("Lỗi xóa học kỳ:", err);
                toast.error("Xóa thất bại do lỗi hệ thống.", { id: toastId });
              }
            }}
          >
            Xác nhận xóa
          </button>
        </div>
      </div>
    ), { duration: 6000 });
  };

  const filteredSemesters = semesters.filter((s) =>
    s.semester_name.toLowerCase().includes(search.toLowerCase())
  );

  const totalItems = filteredSemesters.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedSemesters = filteredSemesters.slice(startIndex, endIndex);

  if (loading) return <div className="p-6 text-center text-gray-500">Đang tải dữ liệu học kỳ...</div>;

  return (
    <div className="p-4 md:p-6 font-sans">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Quản lý Học kỳ</h2>

      {/* Thanh tìm kiếm và nút thêm */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-3">
        <input
          type="text"
          placeholder="Tìm kiếm theo tên học kỳ..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="border px-4 py-2 rounded-md w-full md:w-72 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition duration-150"
        />
        <Link
          to="/dashboard/semesters/addsemester"
          className="px-4 py-2 bg-sky-700 text-white rounded-md hover:bg-sky-800 flex items-center gap-1.5 transition duration-150 w-full md:w-auto justify-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Thêm học kỳ mới
        </Link>
      </div>

      {/* Bảng dữ liệu */}
      <div className="overflow-x-auto bg-white rounded-lg shadow border border-gray-200">
        <table className="min-w-full text-sm text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-5 py-3 font-semibold text-gray-600 tracking-wider">ID</th>
              <th className="px-5 py-3 font-semibold text-gray-600 tracking-wider">Tên học kỳ</th>
              <th className="px-5 py-3 font-semibold text-gray-600 tracking-wider">Ngày bắt đầu</th>
              <th className="px-5 py-3 font-semibold text-gray-600 tracking-wider">Ngày kết thúc</th>
              <th className="px-5 py-3 font-semibold text-gray-600 tracking-wider">Trạng thái</th>
              <th className="px-5 py-3 font-semibold text-gray-600 tracking-wider text-center">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginatedSemesters.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-6 text-gray-500">
                  {search ? "Không tìm thấy học kỳ nào khớp với tìm kiếm." : "Chưa có học kỳ nào."}
                </td>
              </tr>
            ) : (
              paginatedSemesters.map((s) => (
                <tr key={s.semester_id} className="hover:bg-gray-50 transition duration-150">
                  <td className="px-5 py-3 whitespace-nowrap">{s.semester_id}</td>
                  <td className="px-5 py-3 whitespace-nowrap font-medium text-gray-800">{s.semester_name}</td>
                  <td className="px-5 py-3 whitespace-nowrap">{formatDate(s.semester_start_date)}</td>
                  <td className="px-5 py-3 whitespace-nowrap">{formatDate(s.semester_end_date)}</td>
                  <td className="px-5 py-3 whitespace-nowrap">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      s.status === 1 ? 'bg-green-100 text-green-800' :
                      s.status === 2 ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {getStatusText(s.status)}
                    </span>
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-center">
                    <div className="flex justify-center gap-2">
                      <Link
                        to={`/dashboard/semesters/editsemester/${s.semester_id}`}
                        className="p-1.5 border border-gray-300 text-gray-600 rounded-md hover:bg-gray-100 hover:text-sky-600 transition duration-150"
                        title="Chỉnh sửa"
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        onClick={() => handleDelete(s.semester_id)}
                        className="p-1.5 border border-gray-300 text-gray-600 rounded-md hover:bg-red-50 hover:text-red-600 hover:border-red-300 transition duration-150"
                        title="Xóa"
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Phân trang */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row justify-between items-center mt-5 text-sm text-gray-600 bg-white px-4 py-3 rounded-lg shadow border border-gray-200">
          <span>
            Hiển thị {startIndex + 1} - {Math.min(endIndex, totalItems)} / {totalItems} kết quả
          </span>
          <div className="flex items-center gap-1 mt-2 sm:mt-0">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-2.5 py-1.5 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              aria-label="Trang trước"
            >
              &lt;
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
              <button
                key={pageNumber}
                onClick={() => setCurrentPage(pageNumber)}
                className={`px-3 py-1.5 rounded-md border ${
                  currentPage === pageNumber
                    ? "bg-gray-800 text-white border-gray-800"
                    : "border-gray-300 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {pageNumber}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-2.5 py-1.5 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              aria-label="Trang sau"
            >
              &gt;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
