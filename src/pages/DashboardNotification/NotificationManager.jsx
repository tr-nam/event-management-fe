import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Trash2,
  Pencil,
  Search,
  Plus,
  Send,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import notificationApi from "@/api/Notifications/notifications"; 
import { Link } from "react-router-dom";

// ⭐️ HÀM PHÂN TRANG GỌN (Giữ nguyên logic của bạn)
const generatePagination = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "...", totalPages];
  }
  if (currentPage >= totalPages - 3) {
    return [
      1,
      "...",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [
    1,
    "...",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "...",
    totalPages,
  ];
};


const NotificationManager = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // ⭐️ THAY ĐỔI: State lưu trữ object {id, status}
  const [selectedItems, setSelectedItems] = useState([]);
  // State chỉ lưu các mục hợp lệ (đã duyệt) để gửi
  const [validItemsToSend, setValidItemsToSend] = useState([]);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("Tất cả");
  const [selectedStatus, setSelectedStatus] = useState("Tất cả");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; 
  const [totalPages, setTotalPages] = useState(0);
  const [paginationMeta, setPaginationMeta] = useState({ total: 0, from: 0, to: 0 });

  // State Gửi
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [sendType, setSendType] = useState("all");
  const [studentListInput, setStudentListInput] = useState("");

  const typeOptions = ["Tất cả", "Hệ thống", "Sự kiện", "Bảo trì"];
  const statusOptions = ["Tất cả", "Đã duyệt", "Chờ duyệt", "Đã từ chối"];

  // Fetch notifications (Logic phân trang server đã đúng)
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        searchTerm: searchTerm || null,
        type: selectedType === "Tất cả" ? null : selectedType,
        status: selectedStatus === "Tất cả" ? null : selectedStatus,
      };
      
      const res = await notificationApi.getNotifications(params);

      if (res?.success) {
        const mappedNotifications = res.data.map((item) => ({
          ...item,
          notifications_type:
            item.notifications_type === "general"
              ? "Hệ thống"
              : item.notifications_type,
        }));
        setNotifications(mappedNotifications);
        
        setCurrentPage(res.meta.current_page);
        setTotalPages(res.meta.last_page);
        setPaginationMeta({
          total: res.meta.total,
          from: res.meta.from,
          to: res.meta.to,
        });
      } else {
        toast.error(res.message || "Không thể tải thông báo", { id: "fetch-error" });
        setNotifications([]);
        setTotalPages(0);
        setPaginationMeta({ total: 0, from: 0, to: 0 });
      }
    } catch (err) {
      console.error(err);
      toast.error("Không thể kết nối đến máy chủ", { id: "connect-error" });
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, selectedType, selectedStatus]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const currentItems = notifications;
  const paginationItems = useMemo(
    () => generatePagination(currentPage, totalPages),
    [currentPage, totalPages]
  );

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // ⭐️ THAY ĐỔI: toggleSelect giờ nhận cả 'item'
  const toggleSelect = (item) => {
    setSelectedItems((prev) =>
      // Kiểm tra xem item đã tồn tại trong mảng chưa
      prev.some(x => x.id === item.notification_id)
        // Nếu rồi -> Loại bỏ
        ? prev.filter((x) => x.id !== item.notification_id)
        // Nếu chưa -> Thêm object {id, status}
        : [...prev, { id: item.notification_id, status: item.status }]
    );
  };

  // ⭐️ THAY ĐỔI: toggleSelectAll cũng dùng logic object
  const toggleSelectAll = () => {
    // Lấy tất cả item trên trang hiện tại
    const pageItems = currentItems.map(item => ({ id: item.notification_id, status: item.status }));
    const pageIds = pageItems.map(item => item.id);
    const selectedPageIds = selectedItems.map(item => item.id);

    // Kiểm tra xem tất cả item trên trang đã được chọn chưa
    const allOnPageSelected = pageIds.every((id) => selectedPageIds.includes(id));

    if (allOnPageSelected) {
      // Nếu rồi -> Bỏ chọn tất cả item của trang này
      setSelectedItems((prev) => prev.filter((item) => !pageIds.includes(item.id)));
    } else {
      // Nếu chưa -> Thêm các item của trang này (tránh trùng lặp)
      setSelectedItems((prev) => {
        const newItems = pageItems.filter(pItem => !prev.some(sItem => sItem.id === pItem.id));
        return [...prev, ...newItems];
      });
    }
  };

  // ⭐️ THAY ĐỔI: handleDelete lọc theo 'item.id'
  const handleDelete = (id) => {
    toast(
      (t) => (
        <div className="flex flex-col">
          <span>Bạn có chắc muốn xóa thông báo này?</span>
          <div className="mt-2 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => toast.dismiss(t.id)}>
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
                    toast.error(res.message || "Xóa thất bại", { id: "delete-error" });
                  } else {
                    toast.success("Xóa thông báo thành công!");
                    // Lọc ra khỏi state đã chọn
                    setSelectedItems((prev) => prev.filter(item => item.id !== id));
                    
                    if (currentItems.length === 1 && currentPage > 1) {
                      setCurrentPage(currentPage - 1);
                    } else {
                      fetchNotifications();
                    }
                  }
                } catch {
                  toast.error("Lỗi khi xóa thông báo", { id: "delete-error" });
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
        toast.error(res.message || "Import thất bại", { id: "import-error" });
      } else {
        toast.success("Import thành công!");
        setCurrentPage(1); 
      }
    } catch (err) {
      toast.dismiss();
      console.error(err);
      toast.error("Không thể import file, vui lòng kiểm tra định dạng!", {
        id: "import-format-error",
      });
    } finally {
      e.target.value = null;
    }
  };

  // ⭐️⭐️⭐️ FIX BUG CỦA BẠN NẰM Ở ĐÂY ⭐️⭐️⭐️
  const handleSendSelected = () => {
    // 1. Lọc các item đã chọn (từ state) theo status
    const validItems = selectedItems.filter(item => item.status === 1);

    // 2. Kiểm tra (Đây là logic bạn muốn)
    if (validItems.length === 0) {
      toast.error(
        "Vui lòng chọn ít nhất một thông báo đang ở trạng thái 'Đã duyệt' để gửi!",
        { id: "send-select-error" }
      );
      return; // Dừng lại, không mở modal
    }

    // 3. (Tùy chọn) Cảnh báo nếu có một số mục bị bỏ qua
    const invalidCount = selectedItems.length - validItems.length;
    if (invalidCount > 0) {
      toast.error(
        `Đã bỏ qua ${invalidCount} thông báo không ở trạng thái 'Đã duyệt'.`,
        { id: "send-invalid-warning" }
      );
    }

    // 4. Lưu các item hợp lệ vào state để modal sử dụng
    setValidItemsToSend(validItems);
    
    // 5. Mở modal
    setSendType("all");
    setStudentListInput("");
    setIsSendModalOpen(true);
  };

  // ⭐️ THAY ĐỔI: handleConfirmSend giờ sẽ dùng 'validItemsToSend'
  const handleConfirmSend = async () => {
    setIsSendModalOpen(false);
    toast.loading("Đang gửi thông báo...");

    // Lấy danh sách ID hợp lệ từ state
    const idsToSend = validItemsToSend.map(item => item.id);

    if (idsToSend.length === 0) {
      toast.dismiss();
      toast.error("Không có thông báo nào hợp lệ để gửi.", {
        id: "send-confirm-error",
      });
      return;
    }

    // Xóa lựa chọn (cả hai state)
    setSelectedItems([]); 
    setValidItemsToSend([]);
    
    let userIdsToSend = [];
    if (sendType === "group" && studentListInput.trim()) {
      userIdsToSend = studentListInput
        .split(/[\n,]+/)
        .map((id) => id.trim())
        .filter((id) => id.length > 0);

      if (userIdsToSend.length === 0) {
        toast.dismiss();
        toast.error("Vui lòng nhập danh sách mã số sinh viên hợp lệ!", {
          id: "send-list-error",
        });
        return;
      }
    }

    try {
      let successCount = 0;
      // Lặp qua các ID đã được lọc
      for (const id of idsToSend) {
        // Backend không cần check status nữa, nhưng VẪN NÊN check
        await notificationApi.sendNotification(id, userIdsToSend);
        successCount++;
      }

      toast.dismiss();
      toast.success(`Đã gửi thành công ${successCount} thông báo!`);
      
      fetchNotifications(); // Tải lại dữ liệu
    } catch (err) {
      toast.dismiss();
      console.error(err);
      toast.error("Lỗi khi gửi thông báo! Vui lòng thử lại.", {
        id: "send-api-error",
      });
    } finally {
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
        toast.error(res.message || "Không thể thu hồi thông báo!", {
          id: "revoke-error",
        });
      } else {
        toast.success("Thu hồi thành công!");
        fetchNotifications(); 
      }
    } catch (err) {
      toast.dismiss();
      console.error(err);
      toast.error("Lỗi khi thu hồi thông báo!", { id: "revoke-error" });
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
          <Button
            variant="default"
            className="bg-indigo-600 hover:bg-indigo-700"
            onClick={handleSendSelected}
            // ⭐️ THAY ĐỔI: Đếm 'selectedItems.length'
            disabled={selectedItems.length === 0}
          >
            <Send size={16} className="mr-2" /> Gửi đã chọn (
            {selectedItems.length}) 
          </Button>
        </div>
      </div>

      {/* Bộ lọc (Không đổi) */}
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
                  // ⭐️ THAY ĐỔI: Kiểm tra 'selectedItems'
                  checked={
                    currentItems.length > 0 &&
                    currentItems.every((i) =>
                      selectedItems.some(sItem => sItem.id === i.notification_id)
                    )
                  }
                  onChange={toggleSelectAll}
                />
              </th>
              <th className="px-4 py-2 text-left w-20">ID</th>
              <th className="px-4 py-2 text-left min-w-[170px]">Tiêu đề</th>
              <th className="px-4 py-2 text-left min-w-[250px]">Nội dung</th>
              <th className="px-4 py-2 text-left w-28">Loại</th>
              <th className="px-4 py-2 text-left w-28">Trạng thái</th>
              <th className="px-4 py-2 text-left w-40">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={7} className="p-4 text-center text-gray-500">Đang tải dữ liệu...</td></tr>
            ) : currentItems.length === 0 ? (
              <tr><td colSpan={7} className="p-4 text-center text-gray-500">Không tìm thấy thông báo</td></tr>
            ) : (
              currentItems.map((item) => (
                <tr key={item.notification_id}>
                  <td className="px-4 py-2 text-center">
                    <input
                      type="checkbox"
                      // ⭐️ THAY ĐỔI: Kiểm tra 'selectedItems'
                      checked={selectedItems.some(sItem => sItem.id === item.notification_id)}
                      // ⭐️ THAY ĐỔI: Gửi cả 'item'
                      onChange={() => toggleSelect(item)}
                    />
                  </td>
                  <td className="px-3 py-2">{item.notification_id}</td>
                  <td className="px-3 py-2 truncate max-w-2xs">
                    {item.notifications_title}
                  </td>
                  <td className="px-4 py-2 truncate max-w-2xs">
                    {item.notifications_content}
                  </td>
                  <td className="px-4 py-2">{item.notifications_type}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        item.status === 1
                          ? "bg-green-100 text-green-800"
                          : item.status === 0
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {item.status === 0
                        ? "Chờ duyệt"
                        : item.status === 1
                        ? "Đã duyệt"
                        : "Đã từ chối/Thu hồi"}
                    </span>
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

        {/* Phân trang (Không đổi) */}
        <div className="flex flex-col sm:flex-row justify-between items-center p-4 border-t border-gray-200 gap-2 sm:gap-0">
          <div>
            Hiển thị {paginationMeta.from || 0} - {paginationMeta.to || 0} /{" "}
            {paginationMeta.total || 0} kết quả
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
            {paginationItems.map((item, index) =>
              typeof item === "number" ? (
                <Button
                  key={index}
                  variant={currentPage === item ? "default" : "outline"}
                  size="sm"
                  onClick={() => handlePageChange(item)}
                >
                  {item}
                </Button>
              ) : (
                <span
                  key={index}
                  className="flex items-center justify-center px-3 py-1 text-sm h-9 w-9"
                >
                  ...
                </span>
              )
            )}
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

      {/* ⭐️ THAY ĐỔI: Modal title giờ đếm 'validItemsToSend' */}
      {isSendModalOpen && (
        <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md animate-in fade-in-0 zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <Send size={20} className="mr-2 text-indigo-600" />
                {/* ⭐️ Đếm số mục hợp lệ */}
                Gửi Thông báo ({validItemsToSend.length} mục hợp lệ)
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSendModalOpen(false)}
              >
                <X size={20} />
              </Button>
            </div>

            {/* ... (Phần còn lại của modal không đổi) ... */}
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
                  Hệ thống sẽ kiểm tra và chỉ gửi cho các mã số sinh viên hợp
                  lệ tồn tại trong hệ thống.
                </p>
              </div>
            )}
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