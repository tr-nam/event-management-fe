import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import notificationApi from "@/api/Notifications/notifications";
import DOMPurify from "dompurify"; // ✅ Đã có

const AddNotification = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    notifications_title: "",
    notifications_content: "",
    notifications_type: "Hệ thống",
    status: 0,
    sequence: 0,
    version: 1,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Mapping để gửi loại thông báo chính xác cho API
  const mapDisplayTypeToApi = (displayType) => {
    return displayType === 'Hệ thống' ? 'general' : displayType;
  };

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

    // Trạng thái (Dùng giá trị chuỗi cho select, chuyển sang số cho validation)
    const validStatuses = ["1", "0", "-1"];
    if (!validStatuses.includes(String(formData.status))) {
      newErrors.status = "Trạng thái không hợp lệ.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ------------------- HANDLE SUBMIT -------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Vui lòng kiểm tra lại thông tin!");
      return;
    }

    setLoading(true);
    
    // ⭐️ BƯỚC AN TOÀN: Làm sạch nội dung trước khi gửi lên API
    const sanitizedContent = DOMPurify.sanitize(formData.notifications_content);
    
    // Chuẩn bị dữ liệu gửi đi (Mapping giá trị UI sang API)
    const dataToSend = {
        ...formData,
        // Dùng nội dung đã làm sạch
        notifications_content: sanitizedContent, 
        // Mapping loại thông báo
        notifications_type: mapDisplayTypeToApi(formData.notifications_type),
        // Đảm bảo status là số (vì trong form nó là chuỗi)
        status: Number(formData.status), 
    }

    try {
      await notificationApi.createNotification(dataToSend);
      toast.success("Thêm thông báo thành công!");
      navigate("/dashboard/notification");
    } catch (error) {
      console.error("Error creating notification:", error);
      toast.error("Không thể thêm thông báo!");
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
          {errors.notifications_title && (
            <p className="text-red-500 text-sm mt-1">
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