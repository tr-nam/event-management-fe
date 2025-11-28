import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SemesterAPI from "@/api/Semester/semester";
import { toast } from "react-hot-toast";

export default function EditSemester() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [semester, setSemester] = useState({
    semester_name: "",
    semester_start_date: "",
    semester_end_date: "",
    status: 1,
    updated_at: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Lấy dữ liệu ban đầu
  const fetchSemester = async () => {
    setLoading(true);
    try {
      const res = await SemesterAPI.getSemester(id);
      const data = res.data ?? res;

      if (res.success === false) {
        toast.error(res.message || "Không tìm thấy học kỳ");
        navigate("/dashboard/semesters");
      } else {
        setSemester({
          semester_name: data.semester_name || "",
          semester_start_date: data.semester_start_date || "",
          semester_end_date: data.semester_end_date || "",
          status: data.status ?? 1,
          updated_at: data.updated_at || "",
        });
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi khi lấy dữ liệu học kỳ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSemester();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSemester((prev) => ({ ...prev, [name]: value }));
    
    // Xóa lỗi của field đó khi người dùng bắt đầu sửa
    if (errors[name]) {
       setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Hàm kiểm tra dữ liệu trước khi gửi (Client-side Validation)
  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    // 1. Validate Tên học kỳ (Max 100 ký tự)
    if (!semester.semester_name.trim()) {
        newErrors.semester_name = ["Tên học kỳ không được để trống."];
        isValid = false;
    } else if (semester.semester_name.length > 100) {
        newErrors.semester_name = [`Tên học kỳ không được vượt quá 100 ký tự (Hiện tại: ${semester.semester_name.length}).`];
        isValid = false;
    }

    // 2. Validate Ngày tháng
    if (semester.semester_start_date && semester.semester_end_date) {
        const start = new Date(semester.semester_start_date);
        const end = new Date(semester.semester_end_date);
        if (end < start) {
            newErrors.semester_end_date = ["Ngày kết thúc phải sau hoặc bằng ngày bắt đầu."];
            isValid = false;
        }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({}); // Reset lỗi cũ

    // Chạy validate ở client trước
    if (!validateForm()) {
        toast.error("Vui lòng kiểm tra lại thông tin nhập vào.");
        return;
    }

    setSubmitting(true);

    try {
      const res = await SemesterAPI.updateSemester(id, semester);

      // --- LOGIC QUAN TRỌNG: Kiểm tra cả success=false HOẶC tồn tại object errors ---
      if ((res && res.success === false) || (res && res.errors)) {
        
        // Nếu server trả về danh sách lỗi chi tiết
        if (res.errors) {
            setErrors(res.errors);
            // Lấy thông báo lỗi đầu tiên để toast
            const firstError = Object.values(res.errors).flat()[0]; 
            toast.error(firstError || "Dữ liệu không hợp lệ");
        } else {
            toast.error(res.message || "Cập nhật thất bại");
        }
        
        setSubmitting(false);
        return; // Dừng hàm, KHÔNG chạy xuống đoạn success bên dưới
      }

      // Nếu không có lỗi
      toast.success("Cập nhật học kỳ thành công");
      navigate("/dashboard/semesters");

    } catch (error) {
      const res = error.response;

      // Xử lý lỗi từ catch (HTTP 422, 409, 500...)
      if (res?.status === 409) {
        const isReload = window.confirm(
          `${res.data.message}\n\nBạn có muốn tải lại dữ liệu mới nhất không?`
        );
        if (isReload) fetchSemester();
      } 
      else if (res?.status === 422 && res.data?.errors) {
        // Lỗi validate từ Laravel trả về 422
        setErrors(res.data.errors);
        toast.error("Dữ liệu nhập vào không hợp lệ.");
      } 
      else {
        toast.error(res?.data?.message || "Lỗi hệ thống khi cập nhật.");
      }
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-4 text-center">Đang tải dữ liệu...</div>;

  const inputClass = (field) =>
    `w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 ${
      errors[field] ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"
    }`;

  return (
    <div className="p-4 max-w-2xl mx-auto bg-white shadow rounded mt-6">
      <h2 className="text-2xl font-semibold mb-6 text-gray-800">Sửa Học kỳ</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* Tên học kỳ */}
        <div>
          <label className="block mb-1 font-medium text-gray-700">
            Tên học kỳ <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
                type="text"
                name="semester_name"
                value={semester.semester_name}
                onChange={handleChange}
                className={inputClass("semester_name")}
                required
                placeholder="Nhập tên học kỳ..."
            />
            {/* Bộ đếm ký tự */}
            <span className={`absolute right-2 top-2 text-xs ${semester.semester_name.length > 100 ? 'text-red-500 font-bold' : 'text-gray-400'}`}>
                {semester.semester_name.length}/100
            </span>
          </div>
          {errors.semester_name && (
            <p className="text-red-500 text-sm mt-1">{errors.semester_name[0]}</p>
          )}
        </div>

        {/* Ngày bắt đầu */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
            <label className="block mb-1 font-medium text-gray-700">Ngày bắt đầu <span className="text-red-500">*</span></label>
            <input
                type="date"
                name="semester_start_date"
                value={semester.semester_start_date}
                onChange={handleChange}
                className={inputClass("semester_start_date")}
                required
            />
            {errors.semester_start_date && (
                <p className="text-red-500 text-sm mt-1">{errors.semester_start_date[0]}</p>
            )}
            </div>

            {/* Ngày kết thúc */}
            <div>
            <label className="block mb-1 font-medium text-gray-700">Ngày kết thúc <span className="text-red-500">*</span></label>
            <input
                type="date"
                name="semester_end_date"
                value={semester.semester_end_date}
                onChange={handleChange}
                className={inputClass("semester_end_date")}
                required
            />
            {errors.semester_end_date && (
                <p className="text-red-500 text-sm mt-1">{errors.semester_end_date[0]}</p>
            )}
            </div>
        </div>

        {/* Trạng thái */}
        <div>
          <label className="block mb-1 font-medium text-gray-700">Trạng thái</label>
          <select
            name="status"
            value={semester.status}
            onChange={handleChange}
            className={inputClass("status")}
          >
            <option value={0}>Đã qua</option>
            <option value={1}>Hiện tại</option>
            <option value={2}>Sắp tới</option>
          </select>
          {errors.status && (
            <p className="text-red-500 text-sm mt-1">{errors.status[0]}</p>
          )}
        </div>

        {/* Nút bấm */}
        <div className="flex justify-end pt-4 border-t">
            <button
                type="button"
                onClick={() => navigate("/dashboard/semesters")}
                className="px-4 py-2 mr-3 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
            >
                Hủy
            </button>
            <button
                type="submit"
                disabled={submitting}
                className={`px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors ${
                submitting ? "opacity-50 cursor-not-allowed" : ""
                }`}
            >
                {submitting ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
        </div>
      </form>
    </div>
  );
}