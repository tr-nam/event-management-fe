import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import facultyApi from "@/api/Faculty/faculties.js";
import userApi from "@/api/User/user.js";

const EditFaculty = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    faculty_code: "",
    faculty_name: "",
    faculty_short_name: "",
    faculty_description: "",
    faculty_dean_id: "",
    faculty_email: "",
    faculty_phone: "",
    faculty_office: "",
    status: "1",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [deans, setDeans] = useState([]);
  const [searchDean, setSearchDean] = useState("");

  // Lấy danh sách Dean
  useEffect(() => {
    const fetchDeans = async () => {
      try {
        const res = await userApi.getUsers(); // lấy tất cả user tạm thời
        if (res.success) setDeans(res.data?.data || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchDeans();
  }, []);

  // Lấy dữ liệu khoa theo ID
  useEffect(() => {
    const fetchFaculty = async () => {
      try {
        const res = await facultyApi.getFaculty(id);
        if (res.success) {
          const data = res.data;
          setFormData({
            faculty_code: data.faculty_code || "",
            faculty_name: data.faculty_name || "",
            faculty_short_name: data.faculty_short_name || "",
            faculty_description: data.faculty_description || "",
            faculty_dean_id: data.faculty_dean_id?.toString() || "",
            faculty_email: data.faculty_email || "",
            faculty_phone: data.faculty_phone || "",
            faculty_office: data.faculty_office || "",
            status: data.status?.toString() || "1",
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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.faculty_code.trim()) newErrors.faculty_code = "Mã khoa không được để trống.";
    if (!formData.faculty_name.trim()) newErrors.faculty_name = "Tên khoa không được để trống.";
    if (formData.faculty_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.faculty_email)) {
      newErrors.faculty_email = "Email không hợp lệ.";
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
      const res = await facultyApi.updateFaculty(id, formData);
      if (res.success) {
        toast.success("Cập nhật khoa thành công!");
        navigate("/dashboard/faculty");
      } else {
        toast.error(res.message || "Cập nhật thất bại!");
        if (res.errors) setErrors(res.errors);
      }
    } catch (error) {
      console.error("Error updating faculty:", error);
      toast.error("Cập nhật thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="p-6 text-center text-gray-500">Đang tải dữ liệu khoa...</div>;
  }

  const filteredDeans = deans.filter((d) =>
    d.full_name.toLowerCase().includes(searchDean.toLowerCase())
  );

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Chỉnh sửa Khoa</h1>
      <p className="text-gray-500 mb-6">Cập nhật đầy đủ thông tin khoa</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Mã Khoa */}
        <div>
          <Label htmlFor="faculty_code">Mã Khoa</Label>
          <Input
            id="faculty_code"
            name="faculty_code"
            value={formData.faculty_code}
            onChange={handleChange}
            placeholder="Nhập mã khoa"
          />
          {errors.faculty_code && <p className="text-red-500 text-sm mt-1">{errors.faculty_code}</p>}
        </div>

        {/* Tên Khoa */}
        <div>
          <Label htmlFor="faculty_name">Tên Khoa</Label>
          <Input
            id="faculty_name"
            name="faculty_name"
            value={formData.faculty_name}
            onChange={handleChange}
            placeholder="Nhập tên khoa"
          />
          {errors.faculty_name && <p className="text-red-500 text-sm mt-1">{errors.faculty_name}</p>}
        </div>

        {/* Tên viết tắt */}
        <div>
          <Label htmlFor="faculty_short_name">Tên viết tắt</Label>
          <Input
            id="faculty_short_name"
            name="faculty_short_name"
            value={formData.faculty_short_name}
            onChange={handleChange}
            placeholder="Nhập tên viết tắt"
          />
        </div>

        {/* Mô tả */}
        <div>
          <Label htmlFor="faculty_description">Mô tả</Label>
          <Textarea
            id="faculty_description"
            name="faculty_description"
            value={formData.faculty_description}
            onChange={handleChange}
            placeholder="Mô tả về khoa"
          />
        </div>

        {/* Trưởng Khoa */}
        <div>
          <Label htmlFor="faculty_dean_id">Trưởng Khoa</Label>
          <Input
            placeholder="Tìm kiếm trưởng khoa..."
            value={searchDean}
            onChange={(e) => setSearchDean(e.target.value)}
            className="mb-2"
          />
          <Select
            value={formData.faculty_dean_id}
            onValueChange={(value) => setFormData((prev) => ({ ...prev, faculty_dean_id: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Chọn trưởng khoa" />
            </SelectTrigger>
            <SelectContent>
              {filteredDeans.map((dean) => (
                <SelectItem key={dean.user_id} value={dean.user_id.toString()}>
                  {dean.full_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Email */}
        <div>
          <Label htmlFor="faculty_email">Email</Label>
          <Input
            id="faculty_email"
            name="faculty_email"
            value={formData.faculty_email}
            onChange={handleChange}
            placeholder="Email liên hệ"
          />
          {errors.faculty_email && <p className="text-red-500 text-sm mt-1">{errors.faculty_email}</p>}
        </div>

        {/* Số điện thoại */}
        <div>
          <Label htmlFor="faculty_phone">Số điện thoại</Label>
          <Input
            id="faculty_phone"
            name="faculty_phone"
            value={formData.faculty_phone}
            onChange={handleChange}
            placeholder="Số điện thoại"
          />
        </div>

        {/* Phòng ban */}
        <div>
          <Label htmlFor="faculty_office">Phòng ban</Label>
          <Input
            id="faculty_office"
            name="faculty_office"
            value={formData.faculty_office}
            onChange={handleChange}
            placeholder="Phòng ban/khu văn phòng"
          />
        </div>

        {/* Trạng thái */}
        <div>
          <Label htmlFor="status">Trạng thái</Label>
          <Select
            value={formData.status}
            onValueChange={(value) => setFormData((prev) => ({ ...prev, status: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Chọn trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Hoạt động</SelectItem>
              <SelectItem value="0">Không hoạt động</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={() => navigate("/dashboard/faculty")}>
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
