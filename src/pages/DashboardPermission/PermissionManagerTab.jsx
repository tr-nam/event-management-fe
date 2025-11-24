import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search, Edit2, Trash2, Key } from "lucide-react";
import PermissionApi from "../../api/Permission/permission.js";
import toast from "react-hot-toast";

export default function PermissionManagerTab() {
  const navigate = useNavigate();
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [perPage] = useState(10);
  const searchTimeout = useRef(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [permissionToDelete, setPermissionToDelete] = useState(null);

  // Lấy danh sách permissions
  const fetchPermissions = async (page = 1, keyword = "") => {
    try {
      setLoading(true);
      const response = await PermissionApi.getPermissions(page, perPage, keyword);

      if (response.success && response.data) {
        const paginatedData = response.data;
        setPermissions(paginatedData.data || []);
        setTotalPages(paginatedData.last_page || 1);
        setTotal(paginatedData.total || 0);
        setCurrentPage(paginatedData.current_page || page);
      } else {
        toast.error(response.message || "Không thể tải danh sách quyền");
        setPermissions([]);
        setTotal(0);
        setTotalPages(1);
      }
    } catch (err) {
      let errorMessage = "Có lỗi xảy ra khi tải danh sách quyền";

      if (err.response) {
        if (err.response.status === 404) {
          errorMessage = "API không tìm thấy. Vui lòng kiểm tra lại.";
        } else if (err.response.status === 401) {
          errorMessage = "Bạn chưa đăng nhập. Vui lòng đăng nhập lại.";
        } else if (err.response.status === 403) {
          errorMessage = "Bạn không có quyền truy cập.";
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }

      toast.error(errorMessage);
      setPermissions([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPermissions(currentPage, search);
  }, [currentPage]);

  // Tìm kiếm với debounce
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);

    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setCurrentPage(1);
      fetchPermissions(1, value);
    }, 500);
  };

  // Mở modal xác nhận xóa
  const handleDeleteClick = (id, name) => {
    setPermissionToDelete({ id, name });
    setShowDeleteModal(true);
    document.body.style.overflow = "hidden";
  };

  // Xác nhận xóa permission
  const handleConfirmDelete = async () => {
    if (!permissionToDelete) return;

    setLoading(true);
    setShowDeleteModal(false);

    try {
      const result = await PermissionApi.deletePermission(permissionToDelete.id);
      
      if (result && result.success) {
        toast.success(`Quyền "${permissionToDelete.name}" đã xóa thành công.`);
        // Reset về trang 1 nếu trang hiện tại không còn dữ liệu
        if (permissions.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
          await fetchPermissions(currentPage - 1, search);
        } else {
          await fetchPermissions(currentPage, search);
        }
      } else {
        const errorMessage = result?.message || result?.error || "Lỗi khi xóa quyền";
        toast.error(errorMessage);
      }
    } catch (err) {
      let errorMessage = "Có lỗi xảy ra khi xóa quyền";

      if (err.response) {
        if (err.response.status === 404) {
          errorMessage = err.response.data?.message || "Quyền không tồn tại hoặc đã bị xóa bởi người dùng khác.";
          await fetchPermissions(currentPage, search);
        } else if (err.response.status === 401) {
          errorMessage = "Bạn chưa đăng nhập hoặc token đã hết hạn.";
        } else if (err.response.status === 403) {
          errorMessage = "Bạn không có quyền xóa quyền này.";
        } else if (err.response.status === 500) {
          errorMessage = err.response.data?.message || err.response.data?.error || "Lỗi server khi xóa quyền.";
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.response.data?.error) {
          errorMessage = err.response.data.error;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
      setPermissionToDelete(null);
      document.body.style.overflow = "unset";
    }
  };

  // Hủy xóa
  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setPermissionToDelete(null);
    document.body.style.overflow = "unset";
  };

  // Chuyển trang
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Tạo mảng số trang để hiển thị
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 2 && i <= currentPage + 2)
    ) {
      pages.push(i);
    } else if (i === currentPage - 3 || i === currentPage + 3) {
      pages.push("...");
    }
  }

  const getActiveBadge = (isActive) => {
    if (isActive === true || isActive === 1) {
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
          Kích hoạt
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
        Vô hiệu
      </span>
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Danh sách quyền</h2>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Tìm kiếm theo tên quyền..."
                value={search}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <button
            onClick={() => navigate("/dashboard/permissions/permissions/add")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus size={20} />
            Thêm quyền
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <p className="text-gray-600">Đang tải...</p>
          </div>
        ) : permissions.length === 0 ? (
          <div className="p-8 text-center">
            <Key size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">Không có dữ liệu</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tên quyền
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mô tả
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kích hoạt
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {permissions.map((permission) => (
                    <tr key={permission.permission_id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {String(permission.permission_id).padStart(3, "0")}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {permission.permission_name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {permission.permission_description || "-"}
                      </td>
                      <td className="px-4 py-3">
                        {getActiveBadge(permission.permission_is_active)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => navigate(`/dashboard/permissions/permissions/edit/${permission.permission_id}`)}
                            className="text-blue-600 hover:text-blue-800"
                            title="Chỉnh sửa"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            className="text-red-600 hover:text-red-800"
                            onClick={() => handleDeleteClick(permission.permission_id, permission.permission_name)}
                            disabled={loading}
                            title="Xóa"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Hiển thị {((currentPage - 1) * perPage) + 1} đến {Math.min(currentPage * perPage, total)} trong tổng số {total} quyền
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={currentPage === 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    Trước
                  </button>
                  {pages.map((page, index) => (
                    <button
                      key={index}
                      className={`px-3 py-1 border rounded ${
                        currentPage === page
                          ? "bg-blue-600 text-white border-blue-600"
                          : "border-gray-300 hover:bg-gray-100"
                      }`}
                      onClick={() => typeof page === "number" && handlePageChange(page)}
                      disabled={page === "..."}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={currentPage === totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    Sau
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal xác nhận xóa */}
      {showDeleteModal && permissionToDelete && (
        <div
          className="fixed inset-0 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          style={{ overflow: "hidden" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleCancelDelete();
            }
          }}
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Xác nhận xóa quyền
            </h3>
            <p className="text-gray-700 mb-4">
              Bạn có chắc chắn muốn xóa quyền <strong>"{permissionToDelete.name}"</strong> không?
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-yellow-800">
                <strong>Lưu ý:</strong> Hành động này không thể hoàn tác.
              </p>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleCancelDelete}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {loading ? "Đang xóa..." : "Xóa"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

