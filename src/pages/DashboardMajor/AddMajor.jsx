import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import majorApi from "@/api/Major/majors.js";
import facultyApi from "@/api/Faculty/faculties.js";

const AddMajor = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    major_code: "",
    major_name: "",
    major_description: "",
    faculty_id: "",
    status: "active",
    sequence: 0,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [faculties, setFaculties] = useState([]);

  // Lấy danh sách khoa để chọn
  useEffect(() => {
    const fetchFaculties = async () => {
      try {
        const res = await facultyApi.getFaculties();
        if (res?.success) setFaculties(res.data);
      } catch (err) {
        console.error("Không thể tải danh sách khoa:", err);
      }
    };
    fetchFaculties();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.major_code.trim()) newErrors.major_code = "Mã ngành không được để trống.";
    if (!formData.major_name.trim()) newErrors.major_name = "Tên ngành không được để trống.";
    if (!formData.faculty_id) newErrors.faculty_id = "Vui lòng chọn khoa.";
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
      const payload = {
        ...formData,
        status: formData.status === "active" ? 1 : 0,
      };
      const res = await majorApi.createMajor(payload);

      if (res?.success) {
        toast.success("Thêm ngành học thành công!");
        navigate("/dashboard/major");
      } else {
        toast.error(res?.message || "Không thể thêm ngành học!");
        if (res?.errors) setErrors(res.errors);
      }
    } catch (error) {
      console.error("Lỗi khi thêm ngành:", error);
      toast.error("Không thể thêm ngành! Vui lòng kiểm tra kết nối.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Thêm Ngành Mới</h1>
      <p className="text-gray-500 mb-6">Vui lòng nhập thông tin cho ngành học</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Mã ngành */}
        <div>
          <Label htmlFor="major_code">Mã Ngành</Label>
          <Input
            id="major_code"
            name="major_code"
            value={formData.major_code}
            onChange={handleChange}
            placeholder="Nhập mã ngành"
          />
          {errors.major_code && <p className="text-red-500 text-sm mt-1">{errors.major_code}</p>}
        </div>

        {/* Tên ngành */}
        <div>
          <Label htmlFor="major_name">Tên Ngành</Label>
          <Input
            id="major_name"
            name="major_name"
            value={formData.major_name}
            onChange={handleChange}
            placeholder="Nhập tên ngành"
          />
          {errors.major_name && <p className="text-red-500 text-sm mt-1">{errors.major_name}</p>}
        </div>

        {/* Chọn khoa */}
        <div>
          <Label htmlFor="faculty_id">Khoa</Label>
          <Select
            value={formData.faculty_id}
            onValueChange={(val) => setFormData((prev) => ({ ...prev, faculty_id: val }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Chọn khoa" />
            </SelectTrigger>
            <SelectContent>
              {faculties.map((fac) => (
                <SelectItem key={fac.faculty_id} value={fac.faculty_id.toString()}>
                  {fac.faculty_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.faculty_id && <p className="text-red-500 text-sm mt-1">{errors.faculty_id}</p>}
        </div>

        {/* Mô tả ngành */}
        <div>
          <Label htmlFor="major_description">Mô Tả</Label>
          <Input
            id="major_description"
            name="major_description"
            value={formData.major_description}
            onChange={handleChange}
            placeholder="Nhập mô tả ngành (tùy chọn)"
          />
        </div>

        {/* Trạng thái */}
        <div>
          <Label htmlFor="status">Trạng Thái</Label>
          <Select
            value={formData.status}
            onValueChange={(val) => setFormData((prev) => ({ ...prev, status: val }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Chọn trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Hoạt động</SelectItem>
              <SelectItem value="inactive">Không hoạt động</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Thứ tự hiển thị */}
        <div>
          <Label htmlFor="sequence">Thứ Tự Hiển Thị</Label>
          <Input
            type="number"
            id="sequence"
            name="sequence"
            value={formData.sequence}
            onChange={handleChange}
            min={0}
          />
        </div>

        {/* Nút hành động */}
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" type="button" onClick={() => navigate("/dashboard/major")}>
            Hủy
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Đang lưu..." : "Thêm Ngành"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddMajor;
