import React, { useState, useMemo } from "react";
import { Search, Plus, Calendar, ChevronLeft, ChevronRight, MoreHorizontal, Trash2, Pencil } from "lucide-react";

// --- SIMPLE BUTTON COMPONENT (Dùng lại từ AddBannerForm.jsx) ---
const SimpleButton = ({ children, onClick, variant = "default", type = "button", className = "" }) => {
  let baseClasses = "inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none px-4 py-2";
  let variantClasses = "";

  switch (variant) {
    case "destructive":
      variantClasses = "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500";
      break;
    case "outline":
      // Đã thêm viền và nền trắng cho nút Outline
      variantClasses = "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-gray-300";
      break;
    case "ghost":
      variantClasses = "text-gray-gray-700 hover:bg-gray-100 focus:ring-gray-300";
      break;
    case "default":
    default:
      // Màu tím đậm cho nút chính
      variantClasses = "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500";
      break;
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={`${baseClasses} ${variantClasses} ${className}`}
    >
      {children}
    </button>
  );
};
// --- END SIMPLE BUTTON COMPONENT ---

// Dữ liệu giả lập cho bảng: Cập nhật loại thông báo thành các Khoa/Phòng ban
const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    category: { label: "Thông báo lịch thi cuối kỳ", type: "Công nghệ Thông tin (CNTT)", color: "bg-blue-100 text-blue-800" },
    content: "Thông báo về lịch thi cuối kỳ học kỳ 1 năm học 2024-2025.",
    loai: { label: "Sự kiện", color: "bg-purple-100 text-purple-800" },
    doiTuong: "Sinh viên Khoa CNTT",
    nguoiDuyet: { name: "Nguyễn Văn A", avatar: "https://placehold.co/32x32/1f7a8c/white?text=A" },
    ngayTao: "15/11/2024",
  },
  {
    id: 2,
    category: { label: "Cảnh báo hệ thống", type: "Phòng Hành chính", color: "bg-red-100 text-red-800" },
    content: "Hệ thống sẽ được bảo trì từ 22:00 ngày 20/11/2024.",
    loai: { label: "Cảnh báo", color: "bg-yellow-100 text-yellow-800" },
    doiTuong: "Tất cả",
    nguoiDuyet: { name: "Trần Thị B", avatar: "https://placehold.co/32x32/6c5b7b/white?text=B" },
    ngayTao: "18/11/2024",
  },
  {
    id: 3,
    category: { label: "Thông tin học phí", type: "Khoa Kinh tế", color: "bg-green-100 text-green-800" },
    content: "Thông báo về việc đóng học phí học kỳ II năm học 2024-2025.",
    loai: { label: "Thông tin", color: "bg-green-100 text-green-800" },
    doiTuong: "Sinh viên toàn trường",
    nguoiDuyet: { name: "Lê Thị C", avatar: "https://placehold.co/32x32/388e3c/white?text=C" },
    ngayTao: "12/11/2024",
  },
  {
    id: 4,
    category: { label: "Tuyển dụng giảng viên", type: "Khoa Ngoại ngữ", color: "bg-indigo-100 text-indigo-800" },
    content: "Thông báo tuyển dụng giảng viên tiếng Anh.",
    loai: { label: "Tuyển dụng", color: "bg-indigo-100 text-indigo-800" },
    doiTuong: "Giảng viên",
    nguoiDuyet: { name: "Phạm Văn D", avatar: "https://placehold.co/32x32/d32f2f/white?text=D" },
    ngayTao: "05/11/2024",
  },
  {
    id: 5,
    category: { label: "Nhắc nhở nộp hồ sơ", type: "Khoa Xây dựng", color: "bg-orange-100 text-orange-800" },
    content: "Nhắc nhở sinh viên chưa nộp hồ sơ tốt nghiệp.",
    loai: { label: "Nhắc nhở", color: "bg-orange-100 text-orange-800" },
    doiTuong: "Sinh viên năm cuối",
    nguoiDuyet: { name: "Võ Thị E", avatar: "https://placehold.co/32x32/ff8f00/white?text=E" },
    ngayTao: "01/11/2024",
  },
  {
    id: 6,
    category: { label: "Hội thảo AI", type: "Công nghệ Thông tin (CNTT)", color: "bg-teal-100 text-teal-800" },
    content: "Hội thảo khoa học về Trí tuệ nhân tạo (AI).",
    loai: { label: "Sự kiện", color: "bg-purple-100 text-purple-800" },
    doiTuong: "Giảng viên & Nghiên cứu sinh",
    nguoiDuyet: { name: "Huỳnh F", avatar: "https://placehold.co/32x32/00838f/white?text=F" },
    ngayTao: "20/10/2024",
  },
  // Thêm dữ liệu để đủ 45 kết quả
  ...Array.from({ length: 39 }, (_, i) => ({
    id: i + 7,
    category: { label: `Thông báo chung số ${i + 7}`, type: "Phòng Đào tạo", color: "bg-gray-100 text-gray-800" },
    content: `Nội dung thông báo giả lập số ${i + 7}.`,
    loai: { label: "Thông tin", color: "bg-gray-100 text-gray-800" },
    doiTuong: "Tất cả",
    nguoiDuyet: { name: `Người G ${i + 7}`, avatar: `https://placehold.co/32x32/757575/white?text=G${i+7}` },
    ngayTao: `01/10/2024`,
  })),
];

// Các lựa chọn cho bộ lọc: Đổi tên biến và giá trị thành các Khoa/Phòng ban
const facultyOptions = ["Tất cả", "Công nghệ Thông tin (CNTT)", "Khoa Kinh tế", "Khoa Ngoại ngữ", "Khoa Xây dựng", "Phòng Hành chính", "Phòng Đào tạo", "Khác"];
const statusOptions = ["Tất cả", "Đã duyệt", "Chờ duyệt", "Đã từ chối"];
const itemsPerPageOptions = [10, 25, 50];

const NotificationManager = () => {
  // State cho bộ lọc
  const [searchTerm, setSearchTerm] = useState("");
  // Đổi tên state từ selectedType thành selectedFaculty
  const [selectedFaculty, setSelectedFaculty] = useState("Tất cả");
  const [selectedStatus, setSelectedStatus] = useState("Tất cả");
  const [startDate, setStartDate] = useState("");

  // State cho phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Lọc dữ liệu
  const filteredData = useMemo(() => {
    return MOCK_NOTIFICATIONS.filter(item => {
      // Lọc theo từ khóa
      const matchesSearch = item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.category.label.toLowerCase().includes(searchTerm.toLowerCase());

      // Lọc theo Khoa (đã đổi tên từ Type)
      const matchesFaculty = selectedFaculty === "Tất cả" || item.category.type === selectedFaculty;

      // Lọc theo trạng thái (Giả định trạng thái dựa trên ID để minh họa)
      const matchesStatus = selectedStatus === "Tất cả" || (
        selectedStatus === "Đã duyệt" && item.id % 3 !== 0 ||
        selectedStatus === "Chờ duyệt" && item.id % 3 === 0
        // Bỏ qua "Đã từ chối"
      );

      // Lọc theo ngày tạo (Minh họa, không dùng Date Picker thực)
      const matchesDate = !startDate || item.ngayTao === startDate;

      return matchesSearch && matchesFaculty && matchesStatus && matchesDate;
    });
  }, [searchTerm, selectedFaculty, selectedStatus, startDate]); // Đã cập nhật dependency selectedFaculty

  // Phân trang
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  const currentItems = filteredData.slice(startIndex, endIndex);

  // Xử lý chuyển trang
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Tạo mảng số trang để hiển thị (tối đa 3 trang chính)
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (currentPage > 2) pages.push('...');
      if (currentPage > 1 && currentPage < totalPages) pages.push(currentPage);
      if (currentPage < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }
    return [...new Set(pages)]; // Loại bỏ các số trang trùng lặp (nếu có)
  };


  // Component đơn giản cho thẻ tag
  const Tag = ({ label, color }) => (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {label}
    </span>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-8 font-['Inter', sans-serif]">
      {/* Cấu hình Font Inter */}
      <style>{`
        .font-inter { font-family: 'Inter', sans-serif; }
        /* Đã điều chỉnh cột cuối cùng từ 40px thành 80px cho hành động (Actions) */
        .grid-header { grid-template-columns: 40px minmax(150px, 1.5fr) 2fr 1fr 1.5fr 1fr 1fr 80px; }
        .grid-row { grid-template-columns: 40px minmax(150px, 1.5fr) 2fr 1fr 1.5fr 1fr 1fr 80px; }
        @media (max-width: 1024px) {
          /* Ẩn các cột phụ trên màn hình nhỏ hơn và điều chỉnh cột Actions */
          .grid-header { grid-template-columns: 40px 1.5fr 2fr 1.5fr 1fr 80px; }
          .grid-row { grid-template-columns: 40px 1.5fr 2fr 1.5fr 1fr 80px; }
          .hide-on-mobile { display: none; }
        }
      `}</style>
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý thông báo</h1>
          <p className="text-sm text-gray-500">Quản lý và theo dõi các thông báo hệ thống</p>
        </div>
        <SimpleButton onClick={() => console.log("Tạo thông báo clicked")} className="shadow-md">
          <Plus size={16} className="mr-1" /> Tạo thông báo
        </SimpleButton>
      </div>

      {/* Khu vực Bộ lọc */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Bộ lọc</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Tìm kiếm */}
          <div className="md:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">Tìm kiếm</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Tìm theo tiêu đề..."
                value={searchTerm}
                onChange={(e) => {setSearchTerm(e.target.value); setCurrentPage(1);}}
                className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-150"
              />
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </div>
          
          {/* Khoa áp dụng (Đã thay thế Loại thông báo) */}
          <div>
            <label htmlFor="faculty-filter" className="block text-sm font-medium text-gray-700 mb-1">Khoa áp dụng</label>
            <select
              id="faculty-filter"
              // Sử dụng state selectedFaculty
              value={selectedFaculty}
              onChange={(e) => {setSelectedFaculty(e.target.value); setCurrentPage(1);}}
              className="w-full border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-150 appearance-none"
            >
              {/* Sử dụng facultyOptions */}
              {facultyOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          
          {/* Trạng thái */}
          <div>
            <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
            <select
              id="status-filter"
              value={selectedStatus}
              onChange={(e) => {setSelectedStatus(e.target.value); setCurrentPage(1);}}
              className="w-full border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-150 appearance-none"
            >
              {statusOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          {/* Ngày tạo (Minh họa Date Input) */}
          <div>
            <label htmlFor="date-filter" className="block text-sm font-medium text-gray-700 mb-1">Ngày tạo</label>
            <div className="relative">
              <input
                id="date-filter"
                type="date"
                placeholder="mm/dd/yyyy"
                value={startDate}
                onChange={(e) => {setStartDate(e.target.value); setCurrentPage(1);}}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-150 pr-10"
              />
              <Calendar size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Danh sách thông báo (Bảng) */}
      <div className="bg-white rounded-xl shadow-lg overflow-x-auto">
        <h3 className="text-lg font-semibold text-gray-800 p-6">Danh sách thông báo</h3>
        
        {/* Header Bảng */}
        <div className="hidden lg:grid grid-header items-center text-left text-xs font-semibold uppercase text-gray-500 bg-gray-50 border-y border-gray-200 p-3">
          <input type="checkbox" className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 ml-2" />
          <div className="truncate">Tiêu đề</div>
          <div className="truncate">Nội dung</div>
          <div className="truncate">Khoa/Phòng ban</div> {/* Đã đổi tên cột */}
          <div className="truncate">Đối tượng</div>
          <div className="truncate">Người duyệt</div>
          <div className="truncate">Ngày tạo</div>
          {/* Cột Actions mới */}
          <div className="text-right pr-2">Actions</div> 
        </div>

        {/* Dòng dữ liệu */}
        {currentItems.length > 0 ? (
          currentItems.map((item) => (
            <div key={item.id} className="grid grid-row items-center border-b border-gray-100 p-3 text-sm hover:bg-gray-50 transition duration-100">
              {/* Checkbox */}
              <input type="checkbox" className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 ml-2" />
              
              {/* Tiêu đề & Khoa/Phòng ban */}
              <div className="font-medium text-gray-900 flex flex-col items-start lg:block">
                <div className="lg:hidden text-xs font-semibold text-gray-500 mb-1">Tiêu đề</div>
                <div className="flex items-center">
                    {/* Thẻ tag là Loại thông báo (Sự kiện, Thông tin,...) */}
                    <div className={`p-1 mr-2 rounded ${item.loai.color} text-xs font-semibold truncate`}>
                        {item.loai.label}
                    </div>
                    {item.category.label}
                </div>
              </div>

              {/* Nội dung */}
              <div className="text-gray-600 truncate">{item.content}</div>
              
              {/* Khoa/Phòng ban (Đã đổi vị trí hiển thị) */}
              <div>
                <Tag label={item.category.type} color={item.category.color} />
              </div>
              
              {/* Đối tượng */}
              <div className="text-gray-600 truncate">{item.doiTuong}</div>
              
              {/* Người duyệt */}
              <div className="flex items-center space-x-2 text-gray-800 truncate">
                <img src={item.nguoiDuyet.avatar} alt={item.nguoiDuyet.name} className="w-6 h-6 rounded-full" />
                <span className="truncate">{item.nguoiDuyet.name.split(' ').slice(0, 2).join(' ')}</span>
              </div>
              
              {/* Ngày tạo */}
              <div className="text-gray-600 truncate">{item.ngayTao}</div>
              
              {/* Actions: Thêm Sửa (Pencil) và Xóa (Trash2) */}
              <div className="flex items-center space-x-2 justify-end pr-2">
                <button 
                    onClick={() => console.log('Edit notification', item.id)} 
                    title="Chỉnh sửa"
                    className="text-gray-500 hover:text-indigo-600 p-1 rounded-md transition-colors"
                >
                  <Pencil size={18} />
                </button>
                <button 
                    onClick={() => console.log('Delete notification', item.id)} 
                    title="Xóa"
                    className="text-gray-500 hover:text-red-600 p-1 rounded-md transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-6 text-center text-gray-500">Không tìm thấy thông báo nào phù hợp với bộ lọc.</div>
        )}
        
        {/* Footer Bảng (Phân trang) */}
        <div className="flex flex-col sm:flex-row justify-between items-center p-4 border-t border-gray-200">
          
          {/* Kết quả hiển thị */}
          <div className="text-sm text-gray-700 mb-3 sm:mb-0">
            Hiển thị **{startIndex + 1}** - **{endIndex}** trong **{totalItems}** kết quả
          </div>

          {/* Điều khiển phân trang */}
          <div className="flex items-center space-x-2">
            {/* Items Per Page */}
            <div className="flex items-center space-x-1 text-sm text-gray-700">
                <span>Hiển thị</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="border border-gray-300 rounded-lg px-2 py-1 text-sm bg-white"
                >
                  {itemsPerPageOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
                <span>kết quả mỗi trang</span>
            </div>

            {/* Pagination Controls */}
            <nav className="flex items-center space-x-2 ml-4" aria-label="Pagination">
              <SimpleButton
                onClick={() => handlePageChange(currentPage - 1)}
                variant="outline"
                className="h-9 w-9 p-0"
                disabled={currentPage === 1}
              >
                <ChevronLeft size={16} />
              </SimpleButton>

              {getPageNumbers().map((page, index) => (
                typeof page === 'number' ? (
                  <SimpleButton
                    key={index}
                    onClick={() => handlePageChange(page)}
                    variant={page === currentPage ? "default" : "outline"}
                    className={`h-9 w-9 p-0 ${page === currentPage ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
                  >
                    {page}
                  </SimpleButton>
                ) : (
                  // Dấu '...' không cần viền
                  <span key={index} className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 h-9">
                    {page}
                  </span>
                )
              ))}

              <SimpleButton
                onClick={() => handlePageChange(currentPage + 1)}
                variant="outline"
                className="h-9 w-9 p-0"
                disabled={currentPage === totalPages}
              >
                <ChevronRight size={16} />
              </SimpleButton>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationManager;
