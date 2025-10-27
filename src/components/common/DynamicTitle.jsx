// src/components/common/DynamicTitle.jsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function DynamicTitle() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    const parts = path.split("/").filter(Boolean); // tách các phần trong URL
    let segments = ["Trang Chủ"];

    // Map tên route sang tiếng Việt
    const map = {
      about: "Giới Thiệu",
      contact: "Liên Hệ",
      support: "Hỗ Trợ",
      event: "Sự Kiện",
      events: "Sự Kiện",
      notifications: "Thông Báo",
      lich: "Lịch Hoạt Động",
      search: "Tìm Kiếm",
      profile: "Hồ Sơ Cá Nhân",
      dashboard: "Bảng Quản Trị",
      semesters: "Học Kỳ",
      users: "Người Dùng",
      settings: "Cài Đặt",
      teachers: "Giảng Viên",
      students: "Sinh Viên",
      courses: "Khóa Học",
      classes: "Lớp Học",
    };

    // Duyệt từng phần trong URL và chuyển sang tiếng Việt
    parts.forEach((part) => {
      const vi = map[part] || capitalize(part);
      segments.push(vi);
    });

    const fullTitle = segments.join(" | ");
    document.title = fullTitle;
  }, [location]);

  return null;
}

// Viết hoa chữ cái đầu nếu không có trong map
function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}
