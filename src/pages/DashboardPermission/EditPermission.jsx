import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PermissionApi from "../../api/Permission/permission.js";
import toast from "react-hot-toast";

export default function EditPermission() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [permission, setPermission] = useState({
    permission_name: "",
    permission_description: "",
    permission_is_active: false,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchPermissionData = async () => {
      try {
        setFetching(true);
        const response = await PermissionApi.getPermission(id);

        if (response.success && response.data) {
          const data = response.data;
          setPermission({
            permission_name: data.permission_name || "",
            permission_description: data.permission_description || "",
            permission_is_active: data.permission_is_active || false,
          });
        } else {
          toast.error(response.message || "Không thể tải thông tin quyền");
          navigate("/dashboard/permissions?tab=permissions");
        }
      } catch (err) {
        let errorMessage = "Có lỗi xảy ra khi tải thông tin quyền";

        if (err.response) {
          if (err.response.status === 404) {
            errorMessage = "Quyền không tồn tại.";
          } else if (err.response.status === 401) {
            errorMessage = "Bạn chưa đăng nhập. Vui lòng đăng nhập lại.";
          } else if (err.response.status === 403) {
            errorMessage = "Bạn không có quyền xem quyền này.";
          } else if (err.response.data?.message) {
            errorMessage = err.response.data.message;
          }
        } else if (err.message) {
          errorMessage = err.message;
        }

        toast.error(errorMessage);
        navigate("/dashboard/permissions?tab=permissions");
      } finally {
        setFetching(false);
      }
    };

    if (id) {
      fetchPermissionData();
    }
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPermission((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    // Xóa lỗi khi người dùng nhập
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!permission.permission_name || permission.permission_name.trim() === "") {
      newErrors.permission_name = "Tên quyền là bắt buộc.";
    } else if (permission.permission_name.length > 55) {
      newErrors.permission_name = "Tên quyền không được vượt quá 55 ký tự.";
    }

    if (permission.permission_description && permission.permission_description.length > 1000) {
      newErrors.permission_description = "Mô tả không được vượt quá 1000 ký tự.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Vui lòng kiểm tra lại thông tin đã nhập.");
      return;
    }

    setLoading(true);

    try {
      const result = await PermissionApi.updatePermission(id, {
        permission_name: permission.permission_name.trim(),
        permission_description: permission.permission_description.trim() || null,
        permission_is_active: permission.permission_is_active,
      });

      if (result && result.success) {
        toast.success("Cập nhật quyền thành công!");
        navigate("/dashboard/permissions?tab=permissions");
      } else {
        toast.error(result?.message || "Không thể cập nhật quyền.");
      }
    } catch (err) {
      let errorMessage = "Có lỗi xảy ra khi cập nhật quyền";

      if (err.response) {
        if (err.response.status === 422) {
          // Validation errors
          const validationErrors = err.response.data?.errors;
          if (validationErrors) {
            setErrors(validationErrors);
            const firstError = Object.values(validationErrors)[0];
            if (Array.isArray(firstError) && firstError.length > 0) {
              toast.error(firstError[0]);
            } else {
              toast.error("Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.");
            }
            // Scroll to first error
            setTimeout(() => {
              const firstErrorField = Object.keys(validationErrors)[0];
              const element = document.querySelector(`[name="${firstErrorField}"]`);
              if (element) {
                element.scrollIntoView({ behavior: "smooth", block: "center" });
                element.focus();
              }
            }, 100);
            return;
          }
          errorMessage = err.response.data?.message || "Dữ liệu không hợp lệ.";
        } else if (err.response.status === 404) {
          errorMessage = "Quyền không tồn tại hoặc đã bị xóa.";
        } else if (err.response.status === 401) {
          errorMessage = "Bạn chưa đăng nhập. Vui lòng đăng nhập lại.";
        } else if (err.response.status === 403) {
          errorMessage = "Bạn không có quyền cập nhật quyền này.";
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-gray-600">Đang tải thông tin quyền...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={() => navigate("/dashboard/permissions?tab=permissions")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={20} />
          <span>Quay lại</span>
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Chỉnh sửa quyền</h1>
        <p className="text-sm text-gray-600 mt-1">Cập nhật thông tin quyền trong hệ thống</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tên quyền */}
          <div>
            <label htmlFor="permission_name" className="block text-sm font-medium text-gray-700 mb-2">
              Tên quyền <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="permission_name"
              name="permission_name"
              value={permission.permission_name}
              onChange={handleChange}
              maxLength={55}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.permission_name ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Nhập tên quyền"
            />
            {errors.permission_name && (
              <p className="mt-1 text-sm text-red-600">{errors.permission_name}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              {permission.permission_name.length}/55 ký tự
            </p>
          </div>

          {/* Mô tả */}
          <div>
            <label htmlFor="permission_description" className="block text-sm font-medium text-gray-700 mb-2">
              Mô tả
            </label>
            <textarea
              id="permission_description"
              name="permission_description"
              value={permission.permission_description}
              onChange={handleChange}
              maxLength={1000}
              rows={4}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.permission_description ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Nhập mô tả quyền (tùy chọn)"
            />
            {errors.permission_description && (
              <p className="mt-1 text-sm text-red-600">{errors.permission_description}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              {permission.permission_description.length}/1000 ký tự
            </p>
          </div>

          {/* Kích hoạt */}
          <div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="permission_is_active"
                checked={permission.permission_is_active}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Kích hoạt</span>
            </label>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate("/dashboard/permissions?tab=permissions")}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Đang cập nhật..." : "Cập nhật quyền"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

