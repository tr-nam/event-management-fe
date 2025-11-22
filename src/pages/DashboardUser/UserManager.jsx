import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search, Edit2, Trash2, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import UserApi from "../../api/User/user.js";
import toast from "react-hot-toast";

const DEFAULT_AVATAR = "https://ui-avatars.com/api/?name=";

export default function UserManager() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [facultyFilter, setFacultyFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [perPage] = useState(10);
  const searchTimeout = useRef(null);

  // Lấy danh sách faculties
  const fetchFaculties = async () => {
    try {
      const response = await UserApi.getFaculties();
      console.log("Faculties Response:", response); // Debug log
      if (response.success && response.data) {
        setFaculties(Array.isArray(response.data) ? response.data : []);
      } else if (Array.isArray(response)) {
        // Nếu response là array trực tiếp (không có wrapper)
        setFaculties(response);
      } else {
        // Xử lý lỗi từ API
        const errorMessage = response.message || response.error || "Không thể tải danh sách khoa";
        toast.error(errorMessage);
        setFaculties([]);
      }
    } catch (err) {
      console.error("Lỗi khi lấy danh sách khoa:", err);
      const errorMessage = err.response?.data?.message || err.message || "Có lỗi xảy ra khi tải danh sách khoa";
      toast.error(errorMessage);
      setFaculties([]);
    }
  };

  // Lấy danh sách users
  const fetchUsers = async (page = 1, keyword = "", facultyId = "", status = "") => {
    try {
      setLoading(true);
      const response = await UserApi.getUsers(page, perPage, keyword, facultyId, status);
      
      console.log("API Response:", response); // Debug log
      
      if (response.success && response.data) {
        // Laravel pagination structure: response.data contains paginated data
        const paginatedData = response.data;
        console.log("Paginated Data:", paginatedData); // Debug log
        
        setUsers(paginatedData.data || []);
        setTotalPages(paginatedData.last_page || 1);
        setTotal(paginatedData.total || 0);
        setCurrentPage(paginatedData.current_page || page);
      } else {
        console.error("API Error:", response); // Debug log
        // Xử lý các loại lỗi khác nhau
        let errorMessage = "Không thể tải danh sách người dùng";
        
        if (response.message) {
          errorMessage = response.message;
        } else if (typeof response === 'string' && response.includes('could not be found')) {
          errorMessage = "API route không tìm thấy. Vui lòng kiểm tra lại server.";
        } else if (response.error) {
          errorMessage = response.error;
        }
        
        toast.error(errorMessage);
        setUsers([]);
        setTotal(0);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Lỗi khi lấy danh sách người dùng:", err);
      
      let errorMessage = "Có lỗi xảy ra khi tải danh sách người dùng";
      
      if (err.response) {
        // Lỗi từ server (4xx, 5xx)
        if (err.response.status === 404) {
          errorMessage = "API không tìm thấy. Vui lòng kiểm tra lại.";
        } else if (err.response.status === 401) {
          errorMessage = "Bạn chưa đăng nhập. Vui lòng đăng nhập lại.";
        } else if (err.response.status === 403) {
          errorMessage = "Bạn không có quyền truy cập.";
        } else if (err.response.status >= 500) {
          errorMessage = "Lỗi server. Vui lòng thử lại sau.";
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.response.data?.error) {
          errorMessage = err.response.data.error;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      toast.error(errorMessage);
      setUsers([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculties();
    fetchUsers(1, search, facultyFilter, statusFilter);
  }, []);

  // Tìm kiếm (debounce 500ms)
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearch(value);

    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      console.log("Search triggered:", value); // Debug log
      setCurrentPage(1);
      fetchUsers(1, value, facultyFilter, statusFilter);
    }, 500);
  };

  // Lọc theo khoa
  const handleFacultyChange = (e) => {
    const value = e.target.value;
    console.log("Faculty filter changed:", value); // Debug log
    setFacultyFilter(value);
    setCurrentPage(1);
    fetchUsers(1, search, value, statusFilter);
  };

  // Lọc theo trạng thái
  const handleStatusChange = (e) => {
    const value = e.target.value;
    console.log("Status filter changed:", value); // Debug log
    setStatusFilter(value);
    setCurrentPage(1);
    fetchUsers(1, search, facultyFilter, value);
  };

  // Xóa user
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa người dùng "${name}" không?`)) return;
    setLoading(true);
    try {
      const result = await UserApi.deleteUser(id);
      if (result.success) {
        toast.success(`Người dùng "${name}" đã xóa thành công.`);
        fetchUsers(currentPage, search, facultyFilter, statusFilter);
      } else {
        const errorMessage = result.message || result.error || "Lỗi khi xóa người dùng";
        toast.error(errorMessage);
      }
    } catch (err) {
      console.error("Lỗi xóa người dùng:", err);
      
      let errorMessage = "Có lỗi xảy ra khi xóa người dùng";
      
      if (err.response) {
        if (err.response.status === 404) {
          errorMessage = "Người dùng không tồn tại.";
        } else if (err.response.status === 401) {
          errorMessage = "Bạn chưa đăng nhập hoặc token đã hết hạn.";
        } else if (err.response.status === 403) {
          errorMessage = "Bạn không có quyền xóa người dùng này.";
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
    }
  };

  // Chuyển trang
  const handlePageChange = (page) => {
    fetchUsers(page, search, facultyFilter, statusFilter);
  };

  // Lấy role name (nếu không có role, mặc định là Student)
  const getRoleName = (user) => {
    // Nếu có field role trong user
    if (user.role) {
      const roleMap = {
        student: "Student",
        organizer: "Organizer",
        admin: "Admin",
      };
      return roleMap[user.role] || user.role || "Student";
    }
    // Mặc định là Student nếu không có role
    return "Student";
  };

  // Lấy role color
  const getRoleColor = (user) => {
    const role = user.role || "student";
    const roleColors = {
      student: "bg-purple-100 text-purple-700",
      organizer: "bg-blue-100 text-blue-700",
      admin: "bg-red-100 text-red-700",
    };
    return roleColors[role] || "bg-gray-100 text-gray-700";
  };

  // Tính toán pagination
  const startIndex = (currentPage - 1) * perPage + 1;
  const endIndex = Math.min(currentPage * perPage, total);

  // Tạo danh sách số trang hiển thị
  const pageNumbersToShow = 3;
  let startPage = Math.max(currentPage - Math.floor(pageNumbersToShow / 2), 1);
  let endPage = Math.min(startPage + pageNumbersToShow - 1, totalPages);

  if (endPage - startPage < pageNumbersToShow - 1) {
    startPage = Math.max(endPage - pageNumbersToShow + 1, 1);
  }

  const pages = [];
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  if (loading && users.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Quản lý người dùng</h1>
          <p className="text-sm text-gray-600 mt-1">Hiển thị thông tin người dùng</p>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Tìm kiếm theo tên, email, mssv/msct"
                value={search}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>

            {/* Faculty Filter */}
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={facultyFilter}
              onChange={handleFacultyChange}
            >
              <option value="">Tất cả khoa</option>
              {faculties.map((faculty) => (
                <option key={faculty.faculty_id} value={faculty.faculty_id}>
                  {faculty.faculty_name}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              value={statusFilter}
              onChange={handleStatusChange}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="1">Hoạt động</option>
              <option value="0">Không hoạt động</option>
            </select>

            {/* Add User Button */}
            <Link to="/dashboard/users/add">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus size={20} className="mr-2" />
                Thêm User
              </Button>
            </Link>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">HỌ TÊN</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">EMAIL</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">MSSV/MSCT</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">KHOA</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">NGÀNH</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">LỚP</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">ROLE</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">TRẠNG THÁI</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase">THAO TÁC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="px-4 py-8 text-center text-gray-500">
                      Không có dữ liệu
                    </td>
                  </tr>
                ) : (
                  users.map((user) => {
                    // Debug: log user data để kiểm tra
                    if (process.env.NODE_ENV === 'development') {
                      console.log('User data:', user);
                      console.log('User major:', user.major);
                    }
                    return (
                    <tr key={user.user_id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {String(user.user_id).padStart(3, "0")}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <img
                            src={user.avatar_url || `${DEFAULT_AVATAR}${encodeURIComponent(user.full_name || "User")}`}
                            alt={user.full_name}
                            className="w-8 h-8 rounded-full object-cover"
                            onError={(e) => {
                              e.target.src = `${DEFAULT_AVATAR}${encodeURIComponent(user.full_name || "User")}`;
                            }}
                          />
                          <span className="text-sm font-medium text-gray-900">{user.full_name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{user.email}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{user.student_id || "-"}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {user.faculty?.faculty_name || "-"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {user.major?.major_name || user.class?.major?.major_name || "-"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {user.class?.class_name || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user)}`}
                        >
                          {getRoleName(user)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            (user.status === 1 || user.status === true)
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {(user.status === 1 || user.status === true) ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            className="text-blue-600 hover:text-blue-800"
                            title="Chỉnh sửa"
                          >
                            <ExternalLink size={18} />
                          </button>
                          <button
                            className="text-red-600 hover:text-red-800"
                            onClick={() => handleDelete(user.user_id, user.full_name)}
                            disabled={loading}
                            title="Xóa"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 border-t bg-gray-50 flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="text-sm text-gray-600">
              Hiển thị {startIndex} đến {endIndex} của {total} kết quả
            </div>
            <div className="flex items-center gap-1">
              <button
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              {pages.map((page) => (
                <button
                  key={page}
                  className={`px-3 py-1 border rounded ${
                    currentPage === page
                      ? "bg-blue-600 text-white border-blue-600"
                      : "border-gray-300 hover:bg-gray-100"
                  }`}
                  onClick={() => handlePageChange(page)}
                >
                  {page}
                </button>
              ))}
              <button
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

