import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import notificationApi from "@/api/Notifications/notifications";
import DOMPurify from "dompurify"; // ✅ Đã có

// MAP GIÁ TRỊ HIỂN THỊ THÀNH MÃ BACKEND CHUẨN
const mapDisplayTypeToApi = (displayType) => {
    switch (displayType) {
        case 'Hệ thống':
            return 'general'; // Mã chuẩn cho Hệ thống
        case 'Sự kiện':
            return 'event'; // Mã chuẩn cho Sự kiện
        case 'Bảo trì':
            return 'maintenance'; // Mã chuẩn cho Bảo trì
        default:
            return 'general';
    }
};

const AddNotification = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    notifications_title: "",
    notifications_content: "",
    notifications_type: "Hệ thống",
    status: "0",
    sequence: 0,
    version: 1,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // ------------------- HANDLE CHANGE -------------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ------------------- VALIDATION -------------------
  const validateForm = () => {
    const newErrors = {};

    // Tiêu đề
    if (!formData.notifications_title.trim()) {
      newErrors.notifications_title = "Tiêu đề không được để trống.";
    } else if (formData.notifications_title.length < 5) {
      newErrors.notifications_title = "Tiêu đề phải có ít nhất 5 ký tự.";
    } else if (formData.notifications_title.length > 150) {
      newErrors.notifications_title = "Tiêu đề không vượt quá 150 ký tự.";
    }

    // Nội dung
    if (!formData.notifications_content.trim()) {
      newErrors.notifications_content = "Nội dung không được để trống.";
    } else {
      // Sanitize để kiểm tra độ dài nội dung hợp lệ (sau khi loại bỏ mã độc)
      const cleanContent = DOMPurify.sanitize(formData.notifications_content);
      if (cleanContent.length < 10) {
        newErrors.notifications_content = "Nội dung phải có ít nhất 10 ký tự.";
      }
    }

    // Loại thông báo
    const validTypes = ["Hệ thống", "Sự kiện", "Bảo trì"];
    if (!validTypes.includes(formData.notifications_type)) {
      newErrors.notifications_type = "Loại thông báo không hợp lệ.";
    }

    // Trạng thái
    const validStatuses = ["1", "0", "3"]; 
    if (!validStatuses.includes(formData.status)) {
      newErrors.status = "Trạng thái không hợp lệ.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ------------------- HANDLE SUBMIT -------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({}); // Reset lỗi trước khi gửi

    if (!validateForm()) {
      toast.error("Vui lòng kiểm tra lại thông tin!");
      return;
    }

    setLoading(true);
    
    // BƯỚC AN TOÀN: Làm sạch nội dung trước khi gửi lên API
    const sanitizedContent = DOMPurify.sanitize(formData.notifications_content);
    
    // Chuẩn bị dữ liệu gửi đi (Mapping giá trị UI sang API)
    const dataToSend = {
        ...formData,
        notifications_content: sanitizedContent, 
        notifications_type: mapDisplayTypeToApi(formData.notifications_type),
        status: Number(formData.status), 
    }

    try {
      const res = await notificationApi.createNotification(dataToSend);
      
      // KIỂM TRA CHẮN CHẮN ĐÃ THÀNH CÔNG TRƯỚC KHI BÁO THÀNH CÔNG
      if (res?.success === true) {
        toast.success("Thêm thông báo thành công!");
        navigate("/dashboard/notification");
      } else {
          // Xử lý lỗi nếu API trả về { success: false, message: '...' }
          toast.error(res?.message || "Không thể thêm thông báo!");
      }
      
    } catch (error) {
      console.error("Error creating notification:", error);
      
      // Đọc lỗi validation từ Backend (422) và hiển thị chi tiết
      if (error.response?.data?.errors) {
        
        const backendErrors = error.response.data.errors;
        let firstSpecificError = null; // Khởi tạo để tìm lỗi cụ thể

        // Cập nhật state errors để hiển thị bên dưới input và tìm lỗi cụ thể
        const newErrors = {};
        for (const field in backendErrors) {
            // Lấy thông báo lỗi đầu tiên của trường
            const errorMessage = backendErrors[field][0];
            
            // Dịch lỗi tiêu đề trùng lặp sang tiếng Việt
            if (field === 'notifications_title' && errorMessage.includes("has already been taken")) {
                newErrors.notifications_title = "Tiêu đề này đã tồn tại trong hệ thống.";
                firstSpecificError = newErrors.notifications_title;
            } else {
                newErrors[field] = errorMessage;
                // Chỉ lấy lỗi đầu tiên được tìm thấy để hiển thị lên Toast
                if (!firstSpecificError) {
                    firstSpecificError = errorMessage;
                }
            }
        }

        setErrors(newErrors);

        // ⭐️ SỬA TOAST: Luôn ưu tiên hiển thị lỗi cụ thể đã được dịch/lỗi chi tiết
        if (firstSpecificError) {
             toast.error(`Lỗi: ${firstSpecificError}`);
        } else {
             // Nếu không tìm thấy lỗi chi tiết, dùng thông báo lỗi chung từ Backend
            toast.error(error.response.data.message || "Lỗi dữ liệu đầu vào không xác định!");
        }
        
      } else {
        toast.error("Không thể thêm thông báo! Vui lòng kiểm tra kết nối.");
      }
      
    } finally {
      setLoading(false);
    }
  };

  // ------------------- JSX -------------------
  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Thêm thông báo mới
        </h1>
      <p className="text-gray-500 mb-6">
        Nhập thông tin cho thông báo hệ thống
        </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Tiêu đề */}
        <div>
          <Label htmlFor="notifications_title">Tiêu đề</Label>
          <Input
            id="notifications_title"
            name="notifications_title"
            value={formData.notifications_title}
            onChange={handleChange}
            required
            placeholder="Nhập tiêu đề thông báo"
          />
          {/* Hiển thị lỗi từ validation Frontend hoặc Backend */}
          {errors.notifications_title && (
            <p className="text-red-500 text-sm mt-1">
              {/* Lỗi đã được xử lý (dịch sang tiếng Việt nếu cần) trong handleSubmit */}
              {errors.notifications_title}
            </p>
          )}
        </div>

        {/* Nội dung (Có thể chèn HTML cơ bản) */}
        <div>
          <Label htmlFor="notifications_content">Nội dung (Hỗ trợ HTML cơ bản)</Label>
          <Textarea
            id="notifications_content"
            name="notifications_content"
            value={formData.notifications_content}
            onChange={handleChange}
            required
            placeholder="Nhập nội dung chi tiết của thông báo (ví dụ: <b>in đậm</b>)"
            rows={5}
          />
          {errors.notifications_content && (
            <p className="text-red-500 text-sm mt-1">
              {errors.notifications_content}
            </p>
          )}
        </div>

        {/* Loại thông báo */}
        <div>
          <Label htmlFor="notifications_type">Loại thông báo</Label>
          <select
            id="notifications_type"
            name="notifications_type"
            value={formData.notifications_type}
            onChange={handleChange}
            className="border border-gray-300 rounded-md w-full p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Hệ thống">Thông báo hệ thống</option>
            <option value="Sự kiện">Thông báo sự kiện</option>
            <option value="Bảo trì">Thông báo bảo trì</option>
          </select>
          {errors.notifications_type && (
            <p className="text-red-500 text-sm mt-1">
              {errors.notifications_type}
            </p>
          )}
        </div>

        {/* Trạng thái */}
        <div>
          <Label htmlFor="status">Trạng thái duyệt</Label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="border border-gray-300 rounded-md w-full p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="1">Đã duyệt</option>
            <option value="0">Chờ duyệt</option>
            <option value="3">Từ chối</option> {/* Dùng status=3 cho Từ chối/Thu hồi */}
          </select>
          {errors.status && (
            <p className="text-red-500 text-sm mt-1">{errors.status}</p>
          )}
        </div>

        {/* Nút */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/dashboard/notification")}
          >
            Hủy
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Đang lưu..." : "Thêm thông báo"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddNotification;
