import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import facultyApi from "@/api/Faculty/faculties.js";

const AddFaculty = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    faculty_name: "",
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

    if (!formData.faculty_name.trim()) {
      newErrors.faculty_name = "Tên khoa không được để trống.";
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
      const res = await facultyApi.createFaculty(formData);

      if (res?.success) {
        toast.success("Thêm khoa thành công!");
        navigate("/dashboard/faculty");
      } else {
        toast.error(res?.message || "Không thể thêm khoa!");
        if (res?.errors) {
            setErrors(res.errors);
        }
      }
    } catch (error) {
      console.error("Error creating faculty:", error);
      toast.error("Không thể thêm khoa! Vui lòng kiểm tra kết nối.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Thêm Khoa mới</h1>
      <p className="text-gray-500 mb-6">Nhập thông tin cho khoa</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Label htmlFor="faculty_name">Tên Khoa</Label>
          <Input
            id="faculty_name"
            name="faculty_name"
            value={formData.faculty_name}
            onChange={handleChange}
            required
            placeholder="Nhập tên khoa"
          />
          {errors.faculty_name && (
            <p className="text-red-500 text-sm mt-1">{errors.faculty_name}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/dashboard/faculty")}
          >
            Hủy
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Đang lưu..." : "Thêm Khoa"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddFaculty;
