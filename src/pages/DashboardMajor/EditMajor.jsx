import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import majorApi from "@/api/Major/majors.js";
import facultyApi from "@/api/Faculty/faculties.js";

const EditMajor = () => {
  const { id } = useParams();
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
  const [fetching, setFetching] = useState(true);
  const [faculties, setFaculties] = useState([]);

  // Lấy dữ liệu ngành và danh sách khoa
  useEffect(() => {
    const fetchMajor = async () => {
      try {
        const res = await majorApi.getMajor(id);
        if (res?.success) {
          const data = res.data;
          setFormData({
            major_code: data.major_code || "",
            major_name: data.major_name || "",
            major_description: data.major_description || "",
            faculty_id: data.faculty_id?.toString() || "",
            status: data.status === 1 ? "active" : "inactive",
            sequence: data.sequence || 0,
          });
        } else {
          toast.error(res.message || "Không thể tải dữ liệu ngành.");
          navigate("/dashboard/major");
        }
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu ngành:", error);
        toast.error("Không thể tải dữ liệu ngành!");
        navigate("/dashboard/major");
      } finally {
        setFetching(false);
      }
    };

    const fetchFaculties = async () => {
      try {
        const res = await facultyApi.getFaculties();
        if (res?.success) setFaculties(res.data);
      } catch (err) {
        console.error("Không thể tải danh sách khoa:", err);
      }
    };

    fetchFaculties();
    fetchMajor();
  }, [id, navigate]);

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
      const res = await majorApi.updateMajor(id, payload);

      if (res?.success) {
        toast.success("Cập nhật ngành thành công!");
        navigate("/dashboard/major");
      } else {
        toast.error(res?.message || "Cập nhật thất bại!");
        if (res?.errors) setErrors(res.errors);
      }
    } catch (error) {
      console.error("Lỗi khi cập nhật ngành:", error);
      toast.error("Cập nhật thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-6 text-center text-gray-500">Đang tải dữ liệu ngành...</div>;

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Chỉnh Sửa Ngành</h1>
      <p className="text-gray-500 mb-6">Cập nhật thông tin ngành học</p>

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

        {/* Khoa */}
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

        {/* Mô tả */}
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
          <Button type="button" variant="outline" onClick={() => navigate("/dashboard/major")}>
            Hủy
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Đang lưu..." : "Cập nhật Ngành"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default EditMajor;
