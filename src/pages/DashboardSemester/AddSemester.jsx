// src/pages/DashboardSemester/AddSemester.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import SemesterAPI from "@/api/Semester/semester";
import { toast } from "react-hot-toast";

export default function AddSemester() {
  const navigate = useNavigate();
  const [semester, setSemester] = useState({
    semester_name: "",
    semester_start_date: "",
    semester_end_date: "",
    status: 1, // Mặc định là 'Hiện tại'
  });

  const handleChange = (e) => {
    setSemester({ ...semester, [e.target.name]: e.target.value });
  };

  // --- ĐÃ CẬP NHẬT handleSubmit ĐỂ SỬ DỤNG try...catch ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Sử dụng try...catch để bắt lỗi (như lỗi 422 validation)
    try {
      const res = await SemesterAPI.createSemester(semester);

      // 1. Kiểm tra thành công tường minh
      if (res.success === true) {
        toast.success(res.message || "Thêm học kỳ thành công");
        navigate("/dashboard/semesters");
      } else {
        // 2. Trường hợp hiếm: API trả về 200 OK nhưng success: false
        toast.error(res.message || "Có lỗi xảy ra, vui lòng thử lại.");
      }

    } catch (error) {
      // 3. Bắt lỗi (Quan trọng nhất): Lỗi 422, 500, lỗi mạng...
      console.error("Lỗi khi thêm học kỳ:", error);
      
      // 'error.message' chính là thông báo lỗi từ BE
      // ví dụ: "Ngày bắt đầu học kỳ phải sau..."
      toast.error(error.message || "Thêm thất bại do lỗi hệ thống.");
    }
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h2 className="text-2xl font-semibold mb-6">Thêm Học kỳ mới</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Tên học kỳ</label>
          <input
            type="text"
            name="semester_name"
            value={semester.semester_name}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Ngày bắt đầu</label>
          <input
            type="date"
            name="semester_start_date"
            value={semester.semester_start_date}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Ngày kết thúc</label>
          <input
            type="date"
            name="semester_end_date"
            value={semester.semester_end_date}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Trạng thái</label>
          <select
            name="status"
            value={semester.status}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={0}>Đã qua</option>
            <option value={1}>Hiện tại</option>
            <option value={2}>Sắp tới</option>
          </select>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Thêm
          </button>
        </div>
      </form>
    </div>
  );
}