import React, { useState, useEffect, useMemo } from "react";
import { ChevronLeft, ChevronRight, Trash2, Pencil, Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import majorApi from "@/api/Major/majors.js";
import { Link } from "react-router-dom";

// Hàm sinh pagination
const generatePagination = (currentPage, totalPages) => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (currentPage <= 4) return [1, 2, 3, 4, 5, "...", totalPages];
  if (currentPage >= totalPages - 3) return [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
};

const MajorManager = () => {
  const [majors, setMajors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  // Lấy danh sách ngành từ API
  const fetchMajors = async (page) => {
    setLoading(true);
    try {
      const res = await majorApi.getMajors(page);
      if (res.success) {
        setMajors(res.data.data);
        setPagination({
          currentPage: res.data.current_page,
          totalPages: res.data.last_page,
          totalItems: res.data.total,
          perPage: res.data.per_page,
        });
      } else {
        toast.error(res.message || "Không thể tải danh sách ngành.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Không thể kết nối đến máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMajors(currentPage);
  }, [currentPage]);

  // Filter theo search
  const filteredMajors = useMemo(() => {
    return majors.filter(
      (major) =>
        major.major_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        major.major_code.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [majors, searchTerm]);

  const totalPages = pagination.totalPages || 0;
  const paginationItems = useMemo(() => generatePagination(currentPage, totalPages), [currentPage, totalPages]);
  const currentItems = filteredMajors;

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const handleDelete = (id) => {
    toast((t) => (
      <div className="flex flex-col">
        <span>Bạn có chắc muốn xóa ngành này?</span>
        <div className="mt-2 flex justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => toast.dismiss(t.id)}>Hủy</Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                const res = await majorApi.deleteMajor(id);
                if (res?.success) {
                  toast.success("Xóa ngành thành công!");
                  fetchMajors(currentPage);
                } else {
                  toast.error(res.message || "Xóa thất bại.");
                }
              } catch {
                toast.error("Lỗi khi xóa ngành.");
              }
            }}
          >
            Xác nhận
          </Button>
        </div>
      </div>
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8 font-['Inter',sans-serif]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý Ngành</h1>
          <p className="text-sm text-gray-500">Danh sách các ngành trong hệ thống</p>
        </div>
        <div>
          <Link to="/dashboard/major/add">
            <Button className="flex items-center gap-2">
              <Plus size={16} /> Thêm Ngành
            </Button>
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-4 relative">
        <label className="block text-sm font-medium text-gray-700 mb-1">Tìm kiếm</label>
        <input
          type="text"
          placeholder="Tên ngành, mã ngành..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <Search size={16} className="absolute left-3 top-8 text-gray-400" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">Thứ tự</th>
              <th className="px-4 py-2 text-left">Mã ngành</th>
              <th className="px-4 py-2 text-left">Tên Ngành</th>
              <th className="px-4 py-2 text-left">Khoa</th>
              <th className="px-4 py-2 text-left">Trạng thái</th>
              <th className="px-4 py-2 text-left">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-500">Đang tải dữ liệu...</td>
              </tr>
            ) : currentItems.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-500">Không tìm thấy ngành</td>
              </tr>
            ) : (
              currentItems.map((item) => (
                <tr key={item.major_id}>
                  <td className="px-4 py-2">{item.sequence}</td>
                  <td className="px-4 py-2">{item.major_code}</td>
                  <td className="px-4 py-2">{item.major_name}</td>
                  <td className="px-4 py-2">{item.faculty?.faculty_name || "N/A"}</td>
                  <td className="px-4 py-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${item.status === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {item.status === 1 ? "Hoạt động" : "Không hoạt động"}
                    </span>
                  </td>
                  <td className="px-4 py-2 flex flex-wrap gap-2">
                    <Link to={`/dashboard/major/edit/${item.major_id}`}>
                      <Button variant="outline" size="sm" title="Chỉnh sửa">
                        <Pencil size={16} />
                      </Button>
                    </Link>
                    <Button variant="destructive" size="sm" title="Xóa ngành" onClick={() => handleDelete(item.major_id)}>
                      <Trash2 size={16} />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row justify-between items-center p-4 border-t border-gray-200 gap-2 sm:gap-0">
          <div>
            Hiển thị {currentItems.length > 0 ? (currentPage - 1) * pagination.perPage + 1 : 0} -{" "}
            {(currentPage - 1) * pagination.perPage + currentItems.length} / {pagination.totalItems} kết quả
          </div>
          <div className="flex items-center space-x-1">
            <Button variant="outline" size="sm" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
              <ChevronLeft size={16} />
            </Button>
            {paginationItems.map((item, index) =>
              typeof item === "number" ? (
                <Button key={index} variant={currentPage === item ? "default" : "outline"} size="sm" onClick={() => handlePageChange(item)}>
                  {item}
                </Button>
              ) : (
                <span key={index} className="flex items-center justify-center px-3 py-1 text-sm h-9 w-9">...</span>
              )
            )}
            <Button variant="outline" size="sm" onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages || totalPages === 0}>
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MajorManager;
