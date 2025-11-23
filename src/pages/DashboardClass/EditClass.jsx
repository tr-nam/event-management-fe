import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import classApi from "@/api/Class/class.js";

const EditClass = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    class_name: "",
    class_code: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchClass = async () => {
      try {
        const res = await classApi.getClass(id);
        if (res.success) {
          const data = res.data;
          setFormData({
            class_name: data.class_name || "",
            class_code: data.class_code || "",
          });
        } else {
            toast.error(res.message || "Không thể tải dữ liệu lớp học");
            navigate("/dashboard/class");
        }
      } catch (error) {
        console.error("Error fetching class:", error);
        toast.error("Không thể tải dữ liệu lớp học!");
        navigate("/dashboard/class");
      } finally {
        setFetching(false);
      }
    };

    fetchClass();
  }, [id, navigate]);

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

    if (!validateForm()) {
      toast.error("Vui lòng kiểm tra lại thông tin.");
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const res = await classApi.updateClass(id, formData);

      if (res.success) {
        toast.success("Cập nhật lớp học thành công!");
        navigate("/dashboard/class");
      } else {
        toast.error(res.message || "Cập nhật thất bại!");
        if (res.errors) {
            setErrors(res.errors);
        }
      }
    } catch (error) {
      console.error("Error updating class:", error);
      toast.error("Cập nhật thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="p-6 text-center text-gray-500">
        Đang tải dữ liệu lớp học...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Chỉnh sửa Lớp học</h1>
      <p className="text-gray-500 mb-6">Cập nhật thông tin lớp học</p>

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
            {loading ? "Đang lưu..." : "Cập nhật Lớp học"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditClass;
