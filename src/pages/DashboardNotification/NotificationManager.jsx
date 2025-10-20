import React, { useState, useEffect, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Trash2,
  Pencil,
  Search,
  Plus,
  Send,
  RotateCcw,
  Users, // Thêm icon Users cho tính năng gửi nhóm
  X, // Thêm icon X cho nút đóng modal
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import notificationApi from "@/api/Notifications/notifications";
import { Link } from "react-router-dom";

const NotificationManager = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("Tất cả");
  const [selectedStatus, setSelectedStatus] = useState("Tất cả");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // ⭐️ State mới cho chức năng Gửi
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [sendType, setSendType] = useState("all"); // 'all' hoặc 'group'
  const [studentListInput, setStudentListInput] = useState("");

  const typeOptions = ["Tất cả", "Hệ thống", "Sự kiện", "Bảo trì"];
  const statusOptions = ["Tất cả", "Đã duyệt", "Chờ duyệt", "Đã từ chối"];

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationApi.getAllNotifications();
      if (res?.success === false) {
        toast.error(res.message || "Không thể tải dữ liệu thông báo");
        setNotifications([]);
      } else if (Array.isArray(res)) {
        // Ánh xạ 'general' thành 'Hệ thống' nếu cần
        const mappedNotifications = res.map(item => ({
            ...item,
            notifications_type: item.notifications_type === 'general' ? 'Hệ thống' : item.notifications_type
        }));
        setNotifications(mappedNotifications);
      } else if (Array.isArray(res?.data)) {
        // Ánh xạ 'general' thành 'Hệ thống' nếu cần
        const mappedNotifications = res.data.map(item => ({
            ...item,
            notifications_type: item.notifications_type === 'general' ? 'Hệ thống' : item.notifications_type
        }));
        setNotifications(mappedNotifications);
      } else {
        setNotifications([]);
      }
    } catch (err) {
      console.error(err);
      toast.error("Không thể kết nối đến máy chủ");
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Filter + Search (ĐÃ SỬA: Dùng status=3 cho "Đã từ chối")
  const filteredData = useMemo(() => {
    const list = Array.isArray(notifications) ? notifications : [];
    return list.filter((item) => {
      const matchesSearch =
        item.notifications_title
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        item.notifications_content
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());
      const matchesType =
        selectedType === "Tất cả" || item.notifications_type === selectedType;
      const matchesStatus =
        selectedStatus === "Tất cả" ||
        (selectedStatus === "Đã duyệt" && item.status === 1) ||
        (selectedStatus === "Chờ duyệt" && item.status === 0) ||
        (selectedStatus === "Đã từ chối" && item.status === 3); // 💡 Dùng status=3
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [notifications, searchTerm, selectedType, selectedStatus]);

  // Pagination (Không đổi)
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const currentItems = filteredData.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  // Xử lý chọn thông báo (Không đổi)
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const pageIds = currentItems.map((n) => n.notification_id);
    if (pageIds.every((id) => selectedIds.includes(id))) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...pageIds])]);
    }
  };

  // Xóa thông báo (Không đổi)
  const handleDelete = (id) => {
    toast(
      (t) => (
        <div className="flex flex-col">
          <span>Bạn có chắc muốn xóa thông báo này?</span>
          <div className="mt-2 flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => toast.dismiss(t.id)}
            >
              Hủy
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={async () => {
                toast.dismiss(t.id);
                try {
                  const res = await notificationApi.deleteNotification(id);
                  if (res?.success === false) {
                    toast.error(res.message || "Xóa thất bại");
                  } else {
                    toast.success("Xóa thông báo thành công!");
                    setSelectedIds([]);
                    fetchNotifications();
                  }
                } catch {
                  toast.error("Lỗi khi xóa thông báo");
                }
              }}
            >
              Xác nhận
            </Button>
          </div>
        </div>
      ),
      { duration: 5000 }
    );
  };

  // Import Excel (Không đổi)
  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      toast.loading("Đang nhập dữ liệu...");
      const res = await notificationApi.importNotifications(formData);
      toast.dismiss();
      if (res?.success === false) {
        toast.error(res.message || "Import thất bại");
      } else {
        toast.success("Import thành công!");
        fetchNotifications();
      }
    } catch (err) {
      toast.dismiss();
      console.error(err);
      toast.error("Không thể import file, vui lòng kiểm tra định dạng!");
    } finally {
      e.target.value = null;
    }
  };

  const handleSendSelected = () => {
    // 1. Lấy danh sách các thông báo đã được chọn
    const selectedNotifications = notifications.filter(n => selectedIds.includes(n.notification_id));

    // 2. Lọc ra các thông báo hợp lệ (status === 1)
    const validIds = selectedNotifications.filter(n => n.status === 1).map(n => n.notification_id);

    if (validIds.length === 0) {
        toast.error("Vui lòng chọn ít nhất một thông báo đang ở trạng thái 'Đã duyệt' để gửi!");
        return;
    }

    const invalidCount = selectedIds.length - validIds.length;
    if (invalidCount > 0) {
        toast.error(`Đã bỏ qua ${invalidCount} thông báo không ở trạng thái 'Đã duyệt'.`);
    }

    // Cập nhật lại selectedIds chỉ với các ID hợp lệ để modal hiển thị số lượng đúng
    setSelectedIds(validIds); 

    setSendType("all"); // Reset về mặc định
    setStudentListInput(""); // Reset input
    setIsSendModalOpen(true);
};

  // ⭐️ Hàm Gửi Chính Thức (Mới)
  const handleConfirmSend = async () => {
    setIsSendModalOpen(false); // Đóng modal ngay lập tức
    toast.loading("Đang gửi thông báo...");

    // Lọc lại ID HỢP LỆ (status=1) ngay trước khi gửi để đảm bảo tính đồng bộ
    const validIds = notifications
        .filter(n => selectedIds.includes(n.notification_id) && n.status === 1)
        .map(n => n.notification_id);
    
    if (validIds.length === 0) {
        toast.dismiss();
        toast.error("Không có thông báo nào ở trạng thái 'Đã duyệt' để gửi.");
        setSelectedIds([]);
        setStudentListInput("");
        setSendType("all");
        return;
    }

    let userIdsToSend = [];

    if (sendType === "group" && studentListInput.trim()) {
        // Xử lý đầu vào: tách mã SV bằng dấu phẩy hoặc xuống dòng, lọc các mã rỗng
        userIdsToSend = studentListInput
            .split(/[\n,]+/)
            .map((id) => id.trim())
            .filter((id) => id.length > 0);

        if (userIdsToSend.length === 0) {
            toast.dismiss();
            toast.error("Vui lòng nhập danh sách mã số sinh viên hợp lệ!");
            setStudentListInput("");
            setSendType("all");
            return;
        }
    }
    
    try {
        let successCount = 0;
        for (const id of validIds) {
            // Gửi thông báo. Backend sẽ xử lý việc kiểm tra tính hợp lệ của userIdsToSend
            await notificationApi.sendNotification(id, userIdsToSend);
            successCount++;
        }

        toast.dismiss();
        toast.success(`Đã gửi thành công ${successCount} thông báo!`);
        setSelectedIds([]);
        fetchNotifications();
    } catch (err) {
        toast.dismiss();
        console.error(err);
        toast.error("Không thể gửi thông báo! Vui lòng kiểm tra log.");
    } finally {
        // Reset state sau khi hoàn tất
        setStudentListInput("");
        setSendType("all");
    }
};


  // Thu hồi thông báo (Không đổi)
  const handleRevoke = async (id) => {
    toast.loading("Đang thu hồi...");
    try {
      const res = await notificationApi.revokeNotification(id);
      toast.dismiss();
      if (res?.success === false) {
        toast.error(res.message || "Không thể thu hồi thông báo!");
      } else {
        toast.success("Thu hồi thành công!");
        fetchNotifications();
      }
    } catch (err) {
      toast.dismiss();
      console.error(err);
      toast.error("Lỗi khi thu hồi thông báo!");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8 font-['Inter',sans-serif]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Quản lý thông báo
          </h1>
          <p className="text-sm text-gray-500">Danh sách thông báo hệ thống</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/dashboard/notification/addnotification">
            <Button>
              <Plus size={16} className="mr-2" /> Thêm thông báo
            </Button>
          </Link>

          <Button
            variant="outline"
            onClick={() => document.getElementById("fileInput").click()}
          >
            📤 Import
          </Button>
          <input
            id="fileInput"
            type="file"
            name="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleImport}
            className="hidden"
          />

          {/* Nút gửi đã chọn */}
          <Button
            variant="default"
            className="bg-indigo-600 hover:bg-indigo-700"
            onClick={handleSendSelected}
          >
            <Send size={16} className="mr-2" /> Gửi đã chọn (
            {selectedIds.length})
          </Button>
        </div>
        
      </div>
      {/* Bộ lọc */}
      <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tìm kiếm
          </label>
          <input
            type="text"
            placeholder="Tiêu đề hoặc nội dung..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <Search size={16} className="absolute left-3 top-8 text-gray-400" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Loại
          </label>
          <select
            value={selectedType}
            onChange={(e) => {
              setSelectedType(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {typeOptions.map((opt) => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Trạng thái
          </label>
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {statusOptions.map((opt) => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>
      {/* Bảng */}
      <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-center w-12">
                <input
                  type="checkbox"
                  checked={
                    currentItems.length > 0 &&
                    currentItems.every((i) =>
                      selectedIds.includes(i.notification_id)
                    )
                  }
                  onChange={toggleSelectAll}
                />
              </th>
              <th className="px-4 py-2 text-left w-20">ID</th>
              <th className="px-4 py-2 text-left min-w-[200px]">Tiêu đề</th>
              <th className="px-4 py-2 text-left min-w-[250px]">Nội dung</th>
              <th className="px-4 py-2 text-left w-28">Loại</th>
              <th className="px-4 py-2 text-left w-28">Trạng thái</th>
              <th className="px-4 py-2 text-left w-40">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-4 text-center text-gray-500">
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : currentItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-4 text-center text-gray-500">
                  Không tìm thấy thông báo
                </td>
              </tr>
            ) : (
              currentItems.map((item) => (
                <tr key={item.notification_id}>
                  <td className="px-4 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.notification_id)}
                      onChange={() => toggleSelect(item.notification_id)}
                    />
                  </td>
                  <td className="px-4 py-2">{item.notification_id}</td>
                  <td className="px-4 py-2 truncate max-w-xs">
                    {item.notifications_title}
                  </td>
                  <td className="px-4 py-2 truncate max-w-sm">
                    {item.notifications_content}
                  </td>
                  <td className="px-4 py-2">{item.notifications_type}</td>
                  <td className="px-4 py-2">
                    {item.status === 0
                      ? "Chờ duyệt"
                      : item.status === 1
                      ? "Đã duyệt"
                      : item.status === 3 // 💡 Dùng status=3 cho Đã từ chối/Thu hồi
                      ? "Đã từ chối/Thu hồi"
                      : "Khác"}
                  </td>
                  <td className="px-4 py-2 flex flex-wrap gap-2">
                    <Link
                      to={`/dashboard/notification/edit/${item.notification_id}`}
                    >
                      <Button variant="outline" size="sm" title="Chỉnh sửa">
                        <Pencil size={16} />
                      </Button>
                    </Link>
                    <Button
                      variant="destructive"
                      size="sm"
                      title="Xóa thông báo"
                      onClick={() => handleDelete(item.notification_id)}
                    >
                      <Trash2 size={16} />
                    </Button>

                   
                    {item.status === 1 && (
                      <Button
                        variant="outline"
                        size="sm"
                        title="Thu hồi thông báo"
                        onClick={() => handleRevoke(item.notification_id)}
                      >
                        <RotateCcw size={16} />
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Phân trang */}
        <div className="flex flex-col sm:flex-row justify-between items-center p-4 border-t border-gray-200 gap-2 sm:gap-0">
          <div>
            Hiển thị {totalItems === 0 ? 0 : startIndex + 1} - {endIndex} /{" "}
            {totalItems} kết quả
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft size={16} />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => (
              <Button
                key={i}
                variant={currentPage === i + 1 ? "default" : "outline"}
                size="sm"
                onClick={() => handlePageChange(i + 1)}
              >
                {i + 1}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || totalPages === 0}
            >
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      </div>

      {/* ⭐️ MODAL GỬI THÔNG BÁO MỚI */}
      {isSendModalOpen && (
        <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md animate-in fade-in-0 zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <Send size={20} className="mr-2 text-indigo-600" />
                Gửi Thông báo ({selectedIds.length} mục)
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSendModalOpen(false)}
              >
                <X size={20} />
              </Button>
            </div>

            <div className="space-y-4 mb-6">
              <div className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="sendType"
                    value="all"
                    checked={sendType === "all"}
                    onChange={() => setSendType("all")}
                    className="text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                  />
                  <span className="text-sm font-medium text-gray-900">
                    Gửi cho **Tất cả người dùng** (Mặc định)
                  </span>
                </label>
              </div>

              <div className="p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="radio"
                    name="sendType"
                    value="group"
                    checked={sendType === "group"}
                    onChange={() => setSendType("group")}
                    className="text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                  />
                  <span className="text-sm font-medium text-gray-900">
                    Gửi cho **Nhóm sinh viên** cụ thể
                  </span>
                </label>
              </div>
            </div>

            {/* Input danh sách sinh viên */}
            {sendType === "group" && (
              <div className="mb-6 border-t pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <Users size={16} className="mr-1" />
                  Danh sách Mã số sinh viên (student\_id)
                </label>
                <textarea
                  rows="5"
                  placeholder="Dán danh sách mã SV vào đây, cách nhau bằng dấu phẩy, khoảng trắng, hoặc xuống dòng..."
                  value={studentListInput}
                  onChange={(e) => setStudentListInput(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-indigo-500 focus:border-indigo-500 mt-1"
                ></textarea>
                <p className="text-xs text-gray-500 mt-1">
                  Hệ thống sẽ kiểm tra và chỉ gửi cho các mã số sinh viên hợp lệ
                  tồn tại trong hệ thống.
                </p>
              </div>
            )}

            {/* Nút hành động */}
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setIsSendModalOpen(false)}
              >
                Hủy
              </Button>
              <Button
                onClick={handleConfirmSend}
                disabled={
                  sendType === "group" && studentListInput.trim() === ""
                }
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                <Send size={16} className="mr-2" />
                Xác nhận Gửi
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationManager;