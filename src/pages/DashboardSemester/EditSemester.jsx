// src/pages/DashboardSemester/EditSemester.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SemesterAPI from "@/api/Semester/semester";
import { toast } from "react-hot-toast";

export default function EditSemester() {
  const { id } = useParams();
  const navigate = useNavigate();

  // State chứa dữ liệu học kỳ
  const [semester, setSemester] = useState({
    semester_name: "",
    semester_start_date: "",
    semester_end_date: "",
    status: 1,
  });

  const [loading, setLoading] = useState(true);

  // Lấy dữ liệu học kỳ từ API
  const fetchSemester = async () => {
    setLoading(true);
    try {
      const res = await SemesterAPI.getSemester(id);

      // Nếu API trả về object bên trong data
      const data = res.data ?? res;

      if (res.success === false) {
        toast.error(res.message || "Không tìm thấy học kỳ");
      } else {
        setSemester({
          semester_name: data.semester_name || "",
          semester_start_date: data.semester_start_date || "",
          semester_end_date: data.semester_end_date || "",
          status: data.status ?? 1,
        });
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi khi lấy dữ liệu học kỳ");
    } finally {
      setLoading(false);
    }
  };

  // Xử lý input thay đổi
  const handleChange = (e) => {
    const { name, value } = e.target;
    setSemester((prev) => ({ ...prev, [name]: value }));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await SemesterAPI.updateSemester(id, semester);
      if (res.success !== false) {
        toast.success("Cập nhật học kỳ thành công");
        navigate("/dashboard/semesters");
      } else {
        toast.error(res.message || "Cập nhật thất bại");
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi khi cập nhật học kỳ");
    }
  };

  useEffect(() => {
    fetchSemester();
  }, [id]);

  if (loading) return <div className="p-4">Đang tải dữ liệu...</div>;

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <h2 className="text-2xl font-semibold mb-6">Sửa Học kỳ</h2>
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
            Cập nhật
          </button>
        </div>
      </form>
    </div>
  );
}
