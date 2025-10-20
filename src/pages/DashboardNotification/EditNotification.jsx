import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import notificationApi from "@/api/Notifications/notifications";
import DOMPurify from "dompurify";

// Hàm ánh xạ giá trị API sang giá trị hiển thị trên UI
const mapApiTypeToDisplay = (apiType) => {
    switch (apiType) {
        case 'general':
        case 'system': // Thêm 'system' vào ánh xạ
            return 'Hệ thống';
        case 'Sự kiện':
        case 'update': 
            return 'Sự kiện';
        case 'Bảo trì':
            return 'Bảo trì';
        default:
            return 'Hệ thống'; // Mặc định nếu không rõ
    }
};

// Hàm ánh xạ giá trị UI sang giá trị API khi gửi đi
const mapDisplayTypeToApi = (displayType) => {
    // Chúng ta sẽ giả định 'Hệ thống' tương đương với 'general' hoặc 'system'
    // Để đơn giản, ta dùng 'general' nếu loại API cũ của bạn là 'general' (đã thấy trong code cũ)
    return displayType === 'Hệ thống' ? 'general' : displayType;
};


const EditNotification = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    notifications_title: "",
    notifications_content: "",
    notifications_type: "Hệ thống", // Giá trị hiển thị
    status: "0", 
    sequence: 0,
    version: 1,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // ------------------- LẤY DỮ LIỆU CHÍNH XÁC VÀ ÉP KIỂU -------------------
  useEffect(() => {
    const fetchNotification = async () => {
      try {
        const res = await notificationApi.getNotification(id);
        const data = res.data;

        // ✅ SỬA: Ánh xạ giá trị API sang giá trị hiển thị ngay khi fetch
        const displayType = mapApiTypeToDisplay(data.notifications_type);

        setFormData({
          notifications_title: data.notifications_title || "",
          notifications_content: data.notifications_content || "",
          notifications_type: displayType, // Lưu giá trị hiển thị vào state
          status: String(data.status ?? 0), 
          sequence: data.sequence ?? 0,
          version: data.version ?? 1,
        });
      } catch (error) {
        console.error("Error fetching notification:", error);
        toast.error("Không thể tải dữ liệu thông báo!");
        navigate("/dashboard/notification");
      } finally {
        setFetching(false);
      }
    };

    fetchNotification();
  }, [id, navigate]);

  // ------------------- XỬ LÝ INPUT -------------------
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

    if (!formData.notifications_title.trim()) {
      newErrors.notifications_title = "Tiêu đề không được để trống.";
    } else if (formData.notifications_title.length < 5) {
      newErrors.notifications_title = "Tiêu đề phải có ít nhất 5 ký tự.";
    } else if (formData.notifications_title.length > 150) {
      newErrors.notifications_title = "Tiêu đề không vượt quá 150 ký tự.";
    }

    if (!formData.notifications_content.trim()) {
      newErrors.notifications_content = "Nội dung không được để trống.";
    } else {
      const cleanContent = DOMPurify.sanitize(formData.notifications_content);
      if (cleanContent.length < 10) {
        newErrors.notifications_content = "Nội dung phải có ít nhất 10 ký tự.";
      }
    }

    // ✅ SỬA: Validation chỉ cần kiểm tra các giá trị HIỂN THỊ trên UI
    const validDisplayTypes = ["Hệ thống", "Sự kiện", "Bảo trì"];
    if (!validDisplayTypes.includes(formData.notifications_type)) {
      newErrors.notifications_type = "Loại thông báo không hợp lệ.";
    }

    // Dùng mã trạng thái CHUỖI ("3") cho "Từ chối"
    const validStatuses = ["1", "0", "3"]; 
    if (!validStatuses.includes(formData.status)) { 
      newErrors.status = "Trạng thái không hợp lệ.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ------------------- SUBMIT -------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Vui lòng kiểm tra lại thông tin!");
      return;
    }

    setLoading(true);

    // ✅ SỬA: Ánh xạ giá trị hiển thị thành giá trị API (VD: 'Hệ thống' -> 'general')
    const apiType = mapDisplayTypeToApi(formData.notifications_type);
    
    const dataToSend = {
      ...formData,
      notifications_type: apiType, // Gửi giá trị API
      status: Number(formData.status), // Gửi giá trị số
    };

    try {
      await notificationApi.updateNotification(id, dataToSend);
      toast.success("Cập nhật thông báo thành công!");
      navigate("/dashboard/notification");
    } catch (error) {
      console.error("Error updating notification:", error);

      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
        const firstError =
          Object.values(error.response.data.errors).flat()[0] ||
          "Có lỗi xảy ra!";
        toast.error(firstError);
      } else {
        toast.error("Không thể cập nhật thông báo!");
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="p-6 text-center text-gray-500">
        Đang tải dữ liệu thông báo...
      </div>
    );
  }

  // ------------------- JSX -------------------
  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Chỉnh sửa thông báo
      </h1>
      <p className="text-gray-500 mb-6">Cập nhật nội dung thông báo hệ thống</p>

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

        {/* Nội dung */}
        <div>
          <Label htmlFor="notifications_content">Nội dung</Label>
          <Textarea
            id="notifications_content"
            name="notifications_content"
            value={formData.notifications_content}
            onChange={handleChange}
            required
            rows={5}
            placeholder="Nhập nội dung chi tiết của thông báo (có thể dùng HTML cơ bản)"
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
            <option value="3">Từ chối</option>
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
            {loading ? "Đang lưu..." : "Cập nhật thông báo"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditNotification;