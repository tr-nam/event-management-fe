import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import notificationApi from "@/api/Notifications/notifications"; // Sửa lại thành alias để giải quyết lỗi
import DOMPurify from "dompurify";

// ===================== MAP TYPE =====================
const mapApiTypeToDisplay = (apiType) => {
    switch (apiType?.toLowerCase()) {
        case 'general':
        case 'system':
            return 'Hệ thống';
        case 'event':
        case 'update': 
        case 'sự kiện':
            return 'Sự kiện';
        case 'maintenance':
        case 'bảo trì':
            return 'Bảo trì';
        default:
            return 'Hệ thống';
    }
};

const mapDisplayTypeToApi = (displayType) => {
    switch (displayType) {
        case 'Hệ thống':
            return 'general';
        case 'Sự kiện':
            return 'event';
        case 'Bảo trì':
            return 'maintenance';
        default:
            return 'general';
    }
};

// ===================== COMPONENT =====================
const EditNotification = () => {
    const { id } = useParams();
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
    const [fetching, setFetching] = useState(true);

    // ===================== FETCH DATA =====================
    useEffect(() => {
        const fetchNotification = async () => {
            try {
                const res = await notificationApi.getNotification(id);
                const data = res.data;

                const displayType = mapApiTypeToDisplay(data.notifications_type);
                const sanitizedContent = DOMPurify.sanitize(data.notifications_content || "");

                setFormData({
                    notifications_title: data.notifications_title || "",
                    notifications_content: sanitizedContent,
                    notifications_type: displayType, 
                    status: String(data.status ?? 0), 
                    sequence: data.sequence ?? 0,
                    version: data.version ?? 1,
                });
            } catch (error) {
                console.error("Error fetching notification:", error);
                // Xử lý khi fetch lỗi (ví dụ: 404 ban đầu)
                toast.error("Không thể tải dữ liệu thông báo!");
                navigate("/dashboard/notification");
            } finally {
                setFetching(false);
            }
        };

        if (fetching) fetchNotification();
    }, [id, navigate, fetching]);

    // ===================== HANDLE INPUT =====================
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // ===================== VALIDATE =====================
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

        const validDisplayTypes = ["Hệ thống", "Sự kiện", "Bảo trì"];
        if (!validDisplayTypes.includes(formData.notifications_type)) {
            newErrors.notifications_type = "Loại thông báo không hợp lệ.";
        }

        const validStatuses = ["1", "0", "3"];
        if (!validStatuses.includes(formData.status)) {
            newErrors.status = "Trạng thái không hợp lệ.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // ===================== SUBMIT =====================
   const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Vui lòng kiểm tra lại thông tin.");
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const sanitizedContent = DOMPurify.sanitize(formData.notifications_content);
      const apiType = mapDisplayTypeToApi(formData.notifications_type);

      const dataToSend = {
        ...formData,
        notifications_content: sanitizedContent,
        notifications_type: apiType,
        status: Number(formData.status),
        sequence: Number(formData.sequence),
        version: Number(formData.version),
      };

      // 🧩 Gọi API cập nhật
      const res = await notificationApi.updateNotification(id, dataToSend);

      // 🧩 In log ra để chắc chắn cấu trúc phản hồi
      console.log("📦 Kết quả API:", res);

      // ✅ Hỗ trợ mọi kiểu cấu trúc trả về có thể
      const success =
        res?.data?.success ??
        res?.success ??
        res?.data?.data?.success ??
        false;

      const message =
        res?.data?.message ??
        res?.message ??
        res?.data?.data?.message ??
        "Không rõ phản hồi từ máy chủ.";

      if (success) {
        toast.success(message || "Cập nhật thông báo thành công!");
        navigate("/dashboard/notification");
      } else {
        toast.error(message || "Cập nhật thất bại!");
      }
    } catch (error) {
      console.error("❌ Lỗi cập nhật:", error);

      const status = error.response?.status;
      const responseData = error.response?.data;
      const apiErrorMessage = responseData?.message;

      if (status === 422) {
        const apiErrors = responseData?.errors || {};
        setErrors(apiErrors);
        const firstError = Object.values(apiErrors).flat()[0];
        toast.error(firstError || "Dữ liệu không hợp lệ!");
        return;
      }

      if (status === 404) {
        toast.error(apiErrorMessage || "Thông báo không tồn tại hoặc đã bị xóa!");
        navigate("/dashboard/notification");
        return;
      }

      if (status === 409) {
        toast.error(apiErrorMessage || "Xung đột dữ liệu. Vui lòng tải lại trang.");
        return;
      }

      if (status >= 500) {
        toast.error(apiErrorMessage || "Lỗi máy chủ. Vui lòng thử lại sau.");
        return;
      }

      toast.error(apiErrorMessage || "Cập nhật thất bại. Vui lòng thử lại.");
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

    // ===================== JSX =====================
    return (
        <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Chỉnh sửa thông báo
            </h1>
            <p className="text-gray-500 mb-6">Cập nhật nội dung thông báo hệ thống</p>
            <p className="text-xs text-gray-400 mb-4">
                Phiên bản hiện tại: {formData.version}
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
                        placeholder="Nhập nội dung chi tiết thông báo"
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
