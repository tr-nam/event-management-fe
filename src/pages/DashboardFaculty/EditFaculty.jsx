import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import facultyApi from "@/api/Faculty/faculties.js";

const EditFaculty = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    faculty_name: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        const res = await facultyApi.getFaculty(id);
        if (res.success) {
          const data = res.data;
          setFormData({
            faculty_name: data.faculty_name || "",
          });
        } else {
            toast.error(res.message || "Không thể tải dữ liệu khoa");
            navigate("/dashboard/faculty");
        }
      } catch (error) {
        console.error("Error fetching faculty:", error);
        toast.error("Không thể tải dữ liệu khoa!");
        navigate("/dashboard/faculty");
      } finally {
        setFetching(false);
      }
    };

    fetchFaculty();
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

    if (!formData.faculty_name.trim()) {
      newErrors.faculty_name = "Tên khoa không được để trống.";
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
      const res = await facultyApi.updateFaculty(id, formData);

      if (res.success) {
        toast.success("Cập nhật khoa thành công!");
        navigate("/dashboard/faculty");
      } else {
        toast.error(res.message || "Cập nhật thất bại!");
        if (res.errors) {
            setErrors(res.errors);
        }
      }
    } catch (error) {
      console.error("Error updating faculty:", error);
      toast.error("Cập nhật thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="p-6 text-center text-gray-500">
        Đang tải dữ liệu khoa...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Chỉnh sửa Khoa</h1>
      <p className="text-gray-500 mb-6">Cập nhật thông tin khoa</p>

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
            {loading ? "Đang lưu..." : "Cập nhật Khoa"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditFaculty;
