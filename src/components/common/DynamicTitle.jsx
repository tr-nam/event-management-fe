// src/components/common/DynamicTitle.jsx
import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";

/**
 * DynamicTitle component
 * - Tự động đổi title theo URL
 * - Hỗ trợ map route, thêm và sửa tên trang
 */
export default function DynamicTitle() {
  const location = useLocation();
  const [title, setTitle] = useState("Trang Chủ");

  useEffect(() => {
    const path = location.pathname;
    const parts = path.split("/").filter(Boolean); // Lấy các phần của URL
    let segments = ["Trang Chủ"];

    // Map route sang tiếng Việt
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
      add: "Thêm Mới",
      edit: "Chỉnh Sửa",
      view: "Xem Chi Tiết",
      register: "Đăng Ký",
      account: "Tài Khoản",
      rewards: "Phần Thưởng",
      "events-attended": "Sự Kiện Tham Gia",
      "registered-events": "Sự Kiện Đã Đăng Ký",
      faculty: "Khoa",
      class: "Lớp Học",
      major: "Ngành Học",
      volunteers: "Tình Nguyện Viên",
      banners: "Biểu Ngữ",
      notification: "Thông Báo",
      semesters: "Học Kì",
      permissions: "Phân Quyền",
      "change-password": "Đổi Mật Khẩu",
      "confirm-password": "Xác Nhận Mật Khẩu",
      "forgot-password": "Quên Mật Khẩu",
      login: "Đăng Nhập",
    };

    // Duyệt từng phần
    parts.forEach((part) => {
      // Nếu là ID (chỉ chứa số) thì bỏ qua hoặc có thể đổi tên khác
      if (/^\d+$/.test(part)) return;

      const vi = map[part] || capitalize(part);
      segments.push(vi);
    });

    const fullTitle = segments.join(" | ");
    document.title = fullTitle;
    setTitle(fullTitle);
  }, [location]);

  return null;
}

// Viết hoa chữ cái đầu nếu không có trong map
function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}
