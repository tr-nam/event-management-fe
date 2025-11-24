import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import RoleApi from "../../api/Role/role.js";
import toast from "react-hot-toast";

export default function EditRole() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [role, setRole] = useState({
    role_name: "",
    role_description: "",
    role_is_active: false,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchRoleData = async () => {
      try {
        setFetching(true);
        const result = await RoleApi.getRole(id);

        if (result.success && result.data) {
          const roleData = result.data;
          setRole({
            role_name: roleData.role_name || "",
            role_description: roleData.role_description || "",
            role_is_active: roleData.role_is_active ?? false,
          });
        } else {
          toast.error("Không thể tải thông tin vai trò.");
          navigate("/dashboard/permissions?tab=roles");
        }
      } catch (err) {
        let errorMessage = "Có lỗi xảy ra khi tải thông tin vai trò";

        if (err.response) {
          if (err.response.status === 404) {
            errorMessage = "Vai trò không tồn tại.";
            navigate("/dashboard/permissions");
            return;
          } else if (err.response.data?.message) {
            errorMessage = err.response.data.message;
          }
        } else if (err.message) {
          errorMessage = err.message;
        }

        toast.error(errorMessage);
        navigate("/dashboard/permissions?tab=roles");
      } finally {
        setFetching(false);
      }
    };

    if (id) {
      fetchRoleData();
    }
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRole((prev) => ({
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

    if (!role.role_name || role.role_name.trim() === "") {
      newErrors.role_name = "Tên vai trò là bắt buộc.";
    } else if (role.role_name.length > 55) {
      newErrors.role_name = "Tên vai trò không được vượt quá 55 ký tự.";
    }

    if (role.role_description && role.role_description.length > 1000) {
      newErrors.role_description = "Mô tả không được vượt quá 1000 ký tự.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Vui lòng kiểm tra lại thông tin đã nhập.");
      // Scroll to first error
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        document
          .querySelector(`[name="${firstErrorField}"]`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    setLoading(true);
    try {
      const submitData = {
        role_name: role.role_name.trim(),
        role_description: role.role_description?.trim() || null,
        role_is_active: role.role_is_active,
      };

      const result = await RoleApi.updateRole(id, submitData);

      if (result.success) {
        toast.success("Cập nhật vai trò thành công!");
        navigate("/dashboard/permissions?tab=roles");
      } else {
        toast.error(result.message || "Không thể cập nhật vai trò.");
      }
    } catch (err) {
      let errorMessage = "Có lỗi xảy ra khi cập nhật vai trò";

      if (err.response) {
        if (err.response.status === 422) {
          // Validation errors
          const validationErrors = err.response.data?.errors || {};
          setErrors(validationErrors);

          // Hiển thị lỗi đầu tiên
          const firstError = Object.values(validationErrors)[0];
          if (firstError && Array.isArray(firstError) && firstError.length > 0) {
            toast.error(firstError[0]);
          } else {
            toast.error("Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.");
          }

          // Scroll to first error
          const firstErrorField = Object.keys(validationErrors)[0];
          if (firstErrorField) {
            setTimeout(() => {
              document
                .querySelector(`[name="${firstErrorField}"]`)
                ?.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 100);
          }
          return;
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
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-gray-600">Đang tải thông tin vai trò...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/dashboard/permissions?tab=roles")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft size={20} />
            <span>Quay lại</span>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Chỉnh sửa vai trò</h1>
          <p className="text-sm text-gray-600 mt-1">
            Cập nhật thông tin vai trò trong hệ thống
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {/* Thông tin cơ bản */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Thông tin vai trò</h2>
            <div className="space-y-4">
              {/* Tên vai trò */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tên vai trò <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="role_name"
                  value={role.role_name}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.role_name ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Nhập tên vai trò"
                />
                {errors.role_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.role_name}</p>
                )}
              </div>

              {/* Mô tả */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô tả <span className="text-gray-500 text-xs">(Tối đa 1000 ký tự)</span>
                </label>
                <textarea
                  name="role_description"
                  value={role.role_description}
                  onChange={handleChange}
                  rows={4}
                  maxLength={1000}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.role_description ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Nhập mô tả vai trò (tùy chọn)"
                />
                <div className="flex justify-between items-center mt-1">
                  {errors.role_description && (
                    <p className="text-sm text-red-600">{errors.role_description}</p>
                  )}
                  <p className="text-xs text-gray-500 ml-auto">
                    {role.role_description?.length || 0}/1000
                  </p>
                </div>
              </div>

              {/* Kích hoạt */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="role_is_active"
                    checked={role.role_is_active}
                    onChange={handleChange}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Kích hoạt vai trò</span>
                </label>
              </div>

            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate("/dashboard/permissions?tab=roles")}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Đang cập nhật..." : "Cập nhật vai trò"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

