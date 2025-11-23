import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import classApi from "@/api/Class/class.js";
import facultyApi from "@/api/Faculty/faculties.js";
import majorApi from "@/api/Major/majors.js";
import userApi from "@/api/User/user.js";

const AddClass = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    class_name: "",
    class_code: "",
    faculty_id: "",
    major_id: "",
    class_homeroom_teacher_id: "",
    class_start_year: "",
    class_end_year: "",
    class_description: "",
    status: "1",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [faculties, setFaculties] = useState([]);
  const [majors, setMajors] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [searchTeacher, setSearchTeacher] = useState(""); // thêm dòng này
const filteredTeachers = teachers.filter(teacher =>
  teacher.full_name.toLowerCase().includes(searchTeacher.toLowerCase())
);


  // Lấy danh sách faculty, major, teacher
 useEffect(() => {
  const fetchData = async () => {
    try {
      const resFac = await facultyApi.getFaculties();
      if (resFac.success) setFaculties(resFac.data.data || resFac.data);

      const resMaj = await majorApi.getMajors();
      if (resMaj.success) setMajors(resMaj.data.data); // <-- quan trọng

      const resTeach = await userApi.getUsers();
      if (resTeach.success) setTeachers(resTeach.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };
  fetchData();
}, []);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.class_name.trim()) newErrors.class_name = "Tên lớp không được để trống.";
    if (!formData.class_code.trim()) newErrors.class_code = "Mã lớp không được để trống.";
    if (!formData.faculty_id) newErrors.faculty_id = "Vui lòng chọn khoa.";
    if (formData.class_start_year && formData.class_end_year && Number(formData.class_end_year) <= Number(formData.class_start_year)) {
      newErrors.class_end_year = "Năm kết thúc phải lớn hơn năm bắt đầu.";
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
        if (res?.errors) setErrors(res.errors);
      }
    } catch (error) {
      console.error(error);
      toast.error("Không thể thêm lớp học! Vui lòng kiểm tra kết nối.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Thêm Lớp học mới</h1>
      <p className="text-gray-500 mb-6">Nhập thông tin đầy đủ cho lớp học</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Label htmlFor="class_name">Tên Lớp</Label>
          <Input id="class_name" name="class_name" value={formData.class_name} onChange={handleChange} placeholder="Nhập tên lớp học" />
          {errors.class_name && <p className="text-red-500 text-sm mt-1">{errors.class_name}</p>}
        </div>

        <div>
          <Label htmlFor="class_code">Mã Lớp</Label>
          <Input id="class_code" name="class_code" value={formData.class_code} onChange={handleChange} placeholder="Nhập mã lớp học" />
          {errors.class_code && <p className="text-red-500 text-sm mt-1">{errors.class_code}</p>}
        </div>

        <div>
          <Label htmlFor="faculty_id">Khoa</Label>
          <Select value={formData.faculty_id} onValueChange={(val) => setFormData(prev => ({ ...prev, faculty_id: val }))}>
            <SelectTrigger>
              <SelectValue placeholder="Chọn khoa" />
            </SelectTrigger>
            <SelectContent>
              {faculties.map(f => <SelectItem key={f.faculty_id} value={f.faculty_id.toString()}>{f.faculty_name}</SelectItem>)}
            </SelectContent>
          </Select>
          {errors.faculty_id && <p className="text-red-500 text-sm mt-1">{errors.faculty_id}</p>}
        </div>

        <div>
          <Label htmlFor="major_id">Ngành</Label>
          <Select value={formData.major_id} onValueChange={(val) => setFormData(prev => ({ ...prev, major_id: val }))}>
            <SelectTrigger>
              <SelectValue placeholder="Chọn ngành" />
            </SelectTrigger>
            <SelectContent>
              {majors.map(m => <SelectItem key={m.major_id} value={m.major_id.toString()}>{m.major_name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div>
  <Label htmlFor="class_homeroom_teacher_id">Giáo viên chủ nhiệm</Label>
  <Input
    placeholder="Tìm kiếm giáo viên..."
    value={searchTeacher}
    onChange={(e) => setSearchTeacher(e.target.value)}
    className="mb-2"
  />
  <Select
    value={formData.class_homeroom_teacher_id}
    onValueChange={(val) =>
      setFormData((prev) => ({ ...prev, class_homeroom_teacher_id: val }))
    }
  >
    <SelectTrigger>
      <SelectValue placeholder="Chọn giáo viên chủ nhiệm" />
    </SelectTrigger>
    <SelectContent>
      {filteredTeachers.map((teacher) => (
        <SelectItem key={teacher.user_id} value={teacher.user_id.toString()}>
          {teacher.full_name}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>

        <div className="flex gap-2">
          <div className="flex-1">
            <Label htmlFor="class_start_year">Năm bắt đầu</Label>
            <Input type="number" id="class_start_year" name="class_start_year" value={formData.class_start_year} onChange={handleChange} placeholder="2025" />
          </div>
          <div className="flex-1">
            <Label htmlFor="class_end_year">Năm kết thúc</Label>
            <Input type="number" id="class_end_year" name="class_end_year" value={formData.class_end_year} onChange={handleChange} placeholder="2028" />
            {errors.class_end_year && <p className="text-red-500 text-sm mt-1">{errors.class_end_year}</p>}
          </div>
        </div>

        <div>
          <Label htmlFor="class_description">Mô tả</Label>
          <Textarea id="class_description" name="class_description" value={formData.class_description} onChange={handleChange} placeholder="Mô tả về lớp học" />
        </div>

        <div>
          <Label htmlFor="status">Trạng thái</Label>
          <Select value={formData.status} onValueChange={(val) => setFormData(prev => ({ ...prev, status: val }))}>
            <SelectTrigger>
              <SelectValue placeholder="Chọn trạng thái" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">Hoạt động</SelectItem>
              <SelectItem value="0">Không hoạt động</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={() => navigate("/dashboard/class")}>Hủy</Button>
          <Button type="submit" disabled={loading}>{loading ? "Đang lưu..." : "Thêm Lớp học"}</Button>
        </div>
      </form>
    </div>
  );
};

export default AddClass;
