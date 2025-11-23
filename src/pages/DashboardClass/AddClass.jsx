import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import classApi from "@/api/Class/class.js";

const AddClass = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    class_name: "",
    class_code: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.class_name.trim()) {
      newErrors.class_name = "Tên lớp không được để trống.";
    }
    if (!formData.class_code.trim()) {
      newErrors.class_code = "Mã lớp không được để trống.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!validateForm()) {
      toast.error("Vui lòng kiểm tra lại thông tin!");
      return;
    }

    setLoading(true);

    try {
      const res = await classApi.createClass(formData);

      if (res?.success) {
        toast.success("Thêm lớp học thành công!");
        navigate("/dashboard/class");
      } else {
        toast.error(res?.message || "Không thể thêm lớp học!");
        if (res?.errors) {
            setErrors(res.errors);
        }
      }
    } catch (error) {
      console.error("Error creating class:", error);
      toast.error("Không thể thêm lớp học! Vui lòng kiểm tra kết nối.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Thêm Lớp học mới</h1>
      <p className="text-gray-500 mb-6">Nhập thông tin cho lớp học</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Label htmlFor="class_name">Tên Lớp</Label>
          <Input
            id="class_name"
            name="class_name"
            value={formData.class_name}
            onChange={handleChange}
            required
            placeholder="Nhập tên lớp học"
          />
          {errors.class_name && (
            <p className="text-red-500 text-sm mt-1">{errors.class_name}</p>
          )}
        </div>

        <div>
          <Label htmlFor="class_code">Mã Lớp</Label>
          <Input
            id="class_code"
            name="class_code"
            value={formData.class_code}
            onChange={handleChange}
            required
            placeholder="Nhập mã lớp học"
          />
          {errors.class_code && (
            <p className="text-red-500 text-sm mt-1">{errors.class_code}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/dashboard/class")}
          >
            Hủy
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Đang lưu..." : "Thêm Lớp học"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddClass;
