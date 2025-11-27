import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import UserApi from "../../api/User/user.js";
import RoleApi from "../../api/Role/role.js";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button.jsx";
import { Upload, X, Eye, EyeOff } from "lucide-react";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export default function AddUser() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [faculties, setFaculties] = useState([]);
  const [majors, setMajors] = useState([]);
  const [classes, setClasses] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [user, setUser] = useState({
    username: "",
    password: "",
    email: "",
    full_name: "",
    student_id: "",
    date_of_birth: "",
    phone: "",
    faculty_id: "",
    major_id: "",
    class_id: "",
    status: 1,
    gender: "male",
    role_id: "",
  });

  // Lấy danh sách faculties
  useEffect(() => {
    const fetchFaculties = async () => {
      try {
        const response = await UserApi.getFaculties();
        if (response.success && response.data) {
          setFaculties(Array.isArray(response.data) ? response.data : []);
        } else if (Array.isArray(response)) {
          setFaculties(response);
        }
      } catch (err) {
        toast.error("Không thể tải danh sách khoa");
      }
    };
    fetchFaculties();
  }, []);

  // Lấy danh sách majors khi chọn faculty
  useEffect(() => {
    const fetchMajors = async () => {
      if (!user.faculty_id) {
        setMajors([]);
        setClasses([]);
        return;
      }
      try {
        const response = await UserApi.getMajorsByFaculty(user.faculty_id);
        console.log("Majors response:", response);
        
        let majorsList = [];
        if (response?.success && response.data) {
          // Nếu là paginated response, data sẽ có structure { data: [...], current_page: ... }
          if (response.data.data && Array.isArray(response.data.data)) {
            majorsList = response.data.data;
          } else if (Array.isArray(response.data)) {
            majorsList = response.data;
          }
        } else if (Array.isArray(response)) {
          majorsList = response;
        } else if (response?.data) {
          // Handle nested data structure
          if (response.data.data && Array.isArray(response.data.data)) {
            majorsList = response.data.data;
          } else if (Array.isArray(response.data)) {
            majorsList = response.data;
          }
        }
        
        console.log("Majors list:", majorsList);
        setMajors(majorsList);
      } catch (err) {
        console.error("Error fetching majors:", err);
        toast.error("Không thể tải danh sách ngành");
        setMajors([]);
      }
    };
    fetchMajors();
  }, [user.faculty_id]);

  // Lấy danh sách classes khi chọn major
  useEffect(() => {
    const fetchClasses = async () => {
      if (!user.major_id) {
        setClasses([]);
        return;
      }
      try {
        const response = await UserApi.getClassesByMajor(user.major_id);
        console.log("Classes response (AddUser):", response);
        
        let classesList = [];
        if (response?.success && response.data) {
          // Nếu là paginated response, data sẽ có structure { data: [...], current_page: ... }
          if (response.data.data && Array.isArray(response.data.data)) {
            classesList = response.data.data;
          } else if (Array.isArray(response.data)) {
            classesList = response.data;
          }
        } else if (Array.isArray(response)) {
          classesList = response;
        } else if (response?.data) {
          // Handle nested data structure
          if (response.data.data && Array.isArray(response.data.data)) {
            classesList = response.data.data;
          } else if (Array.isArray(response.data)) {
            classesList = response.data;
          }
        }
        
        console.log("Classes list (AddUser):", classesList);
        setClasses(classesList);
      } catch (err) {
        console.error("Error fetching classes:", err);
        toast.error("Không thể tải danh sách lớp");
        setClasses([]);
      }
    };
    fetchClasses();
  }, [user.major_id]);

  // Lấy danh sách roles
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await RoleApi.getRoles(1, 100);
        let roleList = [];
        if (response?.success && response.data) {
          if (Array.isArray(response.data)) {
            roleList = response.data;
          } else if (Array.isArray(response.data.data)) {
            roleList = response.data.data;
          }
        } else if (Array.isArray(response)) {
          roleList = response;
        }

        setRoles(roleList);

        setUser((prev) => {
          if (prev.role_id || roleList.length === 0) {
            return prev;
          }
          return { ...prev, role_id: String(roleList[0].role_id) };
        });
      } catch (err) {
        toast.error("Không thể tải danh sách vai trò");
      }
    };

    fetchRoles();
  }, []);


  const isValidSelectValue = (name, value) => {
    if (value === "" || value === null || value === undefined) return true;
    switch (name) {
      case "faculty_id":
        return faculties.some((faculty) => String(faculty.faculty_id) === String(value));
      case "major_id":
        return majors.some((major) => String(major.major_id) === String(value));
      case "class_id":
        return classes.some((cls) => String(cls.class_id) === String(value));
      case "role_id":
        return roles.some((role) => String(role.role_id) === String(value));
      case "status":
        return value === "0" || value === "1" || value === 0 || value === 1;
      case "gender":
        return ["male", "female", "other"].includes(value);
      default:
        return true;
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (
      ["faculty_id", "major_id", "class_id", "role_id", "status", "gender"].includes(name) &&
      !isValidSelectValue(name, value)
    ) {
      toast.error("Giá trị đã chọn không hợp lệ hoặc không còn tồn tại.");
      return;
    }
    
    // Reset major_id và class_id khi đổi faculty
    if (name === "faculty_id") {
      setUser((prev) => ({ ...prev, faculty_id: value, major_id: "", class_id: "" }));
    } 
    // Reset class_id khi đổi major
    else if (name === "major_id") {
      setUser((prev) => ({ ...prev, major_id: value, class_id: "" }));
    } 
    else {
      setUser({ ...user, [name]: value });
    }

    // Validation real-time khi người dùng nhập
    validateField(name, value);
  };

  // Xử lý khi người dùng rời khỏi trường (onBlur)
  const handleBlur = (e) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  // Xử lý chọn ảnh từ máy
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Xóa lỗi cũ
      if (errors.avatar) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.avatar;
          return newErrors;
        });
      }

      // Kiểm tra extension file (chỉ cho phép .jpg, .jpeg, .png)
      const fileName = file.name.toLowerCase();
      const allowedExtensions = ['.jpg', '.jpeg', '.png'];
      const fileExtension = fileName.substring(fileName.lastIndexOf('.'));
      
      if (!allowedExtensions.includes(fileExtension)) {
        const errorMsg = "Chỉ chấp nhận file ảnh định dạng JPG hoặc PNG.";
        setErrors((prev) => ({ ...prev, avatar: errorMsg }));
        toast.error(errorMsg);
        // Reset input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        return;
      }

      // Kiểm tra kích thước file (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        const errorMsg = "Kích thước ảnh không được vượt quá 5MB";
        setErrors((prev) => ({ ...prev, avatar: errorMsg }));
        toast.error(errorMsg);
        // Reset input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        return;
      }
      
      // Kiểm tra MIME type (để chắc chắn)
      const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedMimeTypes.includes(file.type)) {
        const errorMsg = "Chỉ chấp nhận file ảnh định dạng JPG hoặc PNG.";
        setErrors((prev) => ({ ...prev, avatar: errorMsg }));
        toast.error(errorMsg);
        // Reset input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        return;
      }

      // Xóa lỗi nếu file hợp lệ
      if (errors.avatar) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.avatar;
          return newErrors;
        });
      }

      setAvatarFile(file);

      // Tạo preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Xóa ảnh đã chọn
  const handleRemoveImage = () => {
    setAvatarFile(null);
    setAvatarPreview("");
    // Xóa lỗi ảnh
    if (errors.avatar) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.avatar;
        return newErrors;
      });
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Upload ảnh lên server
  const uploadAvatar = async () => {
    if (!avatarFile) return null;

    try {
      setUploadingImage(true);
      const token = localStorage.getItem("authToken");
      
      const formData = new FormData();
      formData.append("media_image", avatarFile);

      const response = await axios.post(`${BASE_URL}/banners/upload-image`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data && response.data.url) {
        return response.data.url;
      }
      throw new Error("Không nhận được URL ảnh từ server");
    } catch (error) {
      toast.error("Không thể upload ảnh. Vui lòng thử lại.");
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  // Hàm helper để lấy label của field
  const getFieldLabel = (fieldName) => {
    const labels = {
      username: "Tên đăng nhập",
      password: "Mật khẩu",
      email: "Email",
      full_name: "Họ và tên",
      student_id: "MSSV",
      date_of_birth: "Ngày sinh",
      phone: "Số điện thoại",
      faculty_id: "Khoa",
      major_id: "Ngành",
      class_id: "Lớp",
      status: "Trạng thái",
      gender: "Giới tính",
      role_id: "Vai trò",
    };
    return labels[fieldName] || fieldName;
  };

  // Validation real-time cho từng trường
  const validateField = (name, value) => {
    const newErrors = { ...errors };
    
    switch (name) {
      case 'username':
        if (value && value.trim() !== "") {
          // Kiểm tra ký tự đặc biệt: chỉ cho phép chữ, số, dấu gạch dưới và dấu gạch ngang
          const usernameRegex = /^[a-zA-Z0-9_-]+$/;
          if (!usernameRegex.test(value)) {
            newErrors.username = "Tên đăng nhập chỉ được chứa chữ cái, số, dấu gạch dưới (_) và dấu gạch ngang (-).";
          } else if (value.length > 50) {
            newErrors.username = "Tên đăng nhập không được vượt quá 50 ký tự.";
          } else {
            delete newErrors.username;
          }
        } else {
          delete newErrors.username;
        }
        break;

      case 'password':
        if (value && value.trim() !== "") {
          if (value.length < 6) {
            newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự.";
          } else if (value.length > 32) {
            newErrors.password = "Mật khẩu không được vượt quá 32 ký tự.";
          } else {
            delete newErrors.password;
          }
        } else {
          delete newErrors.password;
        }
        break;

      case 'email':
        if (!value || value.trim() === "") {
          newErrors.email = "Email là bắt buộc.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          newErrors.email = "Email không hợp lệ.";
        } else {
          delete newErrors.email;
        }
        break;

      case 'student_id':
        if (!value || value.trim() === "") {
          newErrors.student_id = "MSSV/ MSCT là bắt buộc (sẽ dùng làm tên đăng nhập và mật khẩu).";
        } else {
          // Kiểm tra ký tự: chỉ cho phép chữ và số
          const studentIdRegex = /^[a-zA-Z0-9]+$/;
          if (!studentIdRegex.test(value)) {
            newErrors.student_id = "MSSV/ MSCT chỉ được chứa chữ cái và số.";
          } else if (value.length > 20) {
            newErrors.student_id = "MSSV/ MSCT không được vượt quá 20 ký tự.";
          } else {
            delete newErrors.student_id;
          }
        }
        break;

      case 'full_name':
        if (!value || value.trim() === "") {
          newErrors.full_name = "Họ và tên là bắt buộc.";
        } else if (value.length > 100) {
          newErrors.full_name = "Họ và tên không được vượt quá 100 ký tự.";
        } else {
          // Cho phép tất cả ký tự Unicode letters (bao gồm tiếng Việt có dấu) và khoảng trắng
          const fullNameRegex = /^[\p{L}\s]+$/u;
          if (!fullNameRegex.test(value)) {
            newErrors.full_name = "Họ và tên chỉ được chứa chữ cái và khoảng trắng.";
          } else {
            delete newErrors.full_name;
          }
        }
        break;

      case 'phone':
        if (value && value.trim() !== "") {
          // Loại bỏ khoảng trắng và ký tự đặc biệt để đếm số
          const phoneDigits = value.replace(/[\s\-\(\)\.\+]/g, '');
          
          // Kiểm tra chỉ chứa số (có thể có dấu + ở đầu, dấu gạch ngang, dấu ngoặc, dấu chấm, khoảng trắng)
          const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
          
          if (!phoneRegex.test(value.replace(/\s/g, ''))) {
            newErrors.phone = "Số điện thoại không hợp lệ.";
          } else if (phoneDigits.length < 10) {
            newErrors.phone = "Số điện thoại phải có ít nhất 10 chữ số.";
          } else if (value.length > 15) {
            newErrors.phone = "Số điện thoại không được vượt quá 15 ký tự.";
          } else {
            delete newErrors.phone;
          }
        } else {
          delete newErrors.phone;
        }
        break;

      case 'date_of_birth':
        if (value && value.trim() !== "") {
          const date = new Date(value);
          const today = new Date();
          if (date > today) {
            newErrors.date_of_birth = "Ngày sinh không được lớn hơn ngày hiện tại.";
          } else {
            delete newErrors.date_of_birth;
          }
        } else {
          delete newErrors.date_of_birth;
        }
        break;

      case 'gender':
        if (!value) {
          newErrors.gender = "Giới tính là bắt buộc.";
        } else {
          delete newErrors.gender;
        }
        break;

      case 'role_id':
        if (!value) {
          newErrors.role_id = "Vai trò là bắt buộc.";
        } else {
          delete newErrors.role_id;
        }
        break;

      default:
        break;
    }

    setErrors(newErrors);
  };

  // Validation phía client (cho toàn bộ form)
  const validateForm = () => {
    const newErrors = {};

    // MSSV là bắt buộc (vì sẽ dùng làm username và password)
    if (!user.student_id || user.student_id.trim() === "") {
      newErrors.student_id = "MSSV/ MSCT là bắt buộc (sẽ dùng làm tên đăng nhập và mật khẩu).";
    } else if (user.student_id.length > 20) {
      newErrors.student_id = "MSSV/ MSCT không được vượt quá 20 ký tự.";
    }

    // Email
    if (!user.email || user.email.trim() === "") {
      newErrors.email = "Email là bắt buộc.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
      newErrors.email = "Email không hợp lệ.";
    } else if (user.email.length > 255) {
      newErrors.email = "Email không được vượt quá 255 ký tự.";
    }

    // Họ và tên
    if (!user.full_name || user.full_name.trim() === "") {
      newErrors.full_name = "Họ và tên là bắt buộc.";
    } else if (user.full_name.length > 100) {
      newErrors.full_name = "Họ và tên không được vượt quá 100 ký tự.";
    } else {
      // Cho phép tất cả ký tự Unicode letters (bao gồm tiếng Việt có dấu) và khoảng trắng
      const fullNameRegex = /^[\p{L}\s]+$/u;
      if (!fullNameRegex.test(user.full_name)) {
        newErrors.full_name = "Họ và tên chỉ được chứa chữ cái và khoảng trắng.";
      }
    }

    // Trạng thái
    if (user.status === "" || user.status === null || user.status === undefined) {
      newErrors.status = "Trạng thái là bắt buộc.";
    }

    // Giới tính
    if (!user.gender) {
      newErrors.gender = "Giới tính là bắt buộc.";
    }

    // Vai trò
    if (!user.role_id) {
      newErrors.role_id = "Vai trò là bắt buộc.";
    }

    // Tên đăng nhập
    if (user.username && user.username.trim() !== "") {
      const usernameRegex = /^[a-zA-Z0-9_-]+$/;
      if (!usernameRegex.test(user.username)) {
        newErrors.username = "Tên đăng nhập chỉ được chứa chữ cái, số, dấu gạch dưới (_) và dấu gạch ngang (-).";
      } else if (user.username.length > 50) {
        newErrors.username = "Tên đăng nhập không được vượt quá 50 ký tự.";
      }
    }

    // Mật khẩu
    if (user.password && user.password.trim() !== "") {
      if (user.password.length < 6) {
        newErrors.password = "Mật khẩu phải có ít nhất 6 ký tự.";
      } else if (user.password.length > 32) {
        newErrors.password = "Mật khẩu không được vượt quá 32 ký tự.";
      }
    }

    // MSSV
    if (!user.student_id || user.student_id.trim() === "") {
      newErrors.student_id = "MSSV/ MSCT là bắt buộc (sẽ dùng làm tên đăng nhập và mật khẩu).";
    } else {
      const studentIdRegex = /^[a-zA-Z0-9]+$/;
      if (!studentIdRegex.test(user.student_id)) {
        newErrors.student_id = "MSSV/ MSCT chỉ được chứa chữ cái và số.";
      } else if (user.student_id.length > 20) {
        newErrors.student_id = "MSSV/ MSCT không được vượt quá 20 ký tự.";
      }
    }

    // Số điện thoại (nếu có thì phải hợp lệ)
    if (user.phone && user.phone.trim() !== "") {
      const phoneDigits = user.phone.replace(/[\s\-\(\)\.\+]/g, '');
      const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,9}$/;
      if (!phoneRegex.test(user.phone.replace(/\s/g, ''))) {
        newErrors.phone = "Số điện thoại không hợp lệ.";
      } else if (phoneDigits.length < 10) {
        newErrors.phone = "Số điện thoại phải có ít nhất 10 chữ số.";
      } else if (user.phone.length > 15) {
        newErrors.phone = "Số điện thoại không được vượt quá 15 ký tự.";
      }
    }

    // Ngày sinh
    if (user.date_of_birth && user.date_of_birth.trim() !== "") {
      const date = new Date(user.date_of_birth);
      const today = new Date();
      if (date > today) {
        newErrors.date_of_birth = "Ngày sinh không được lớn hơn ngày hiện tại.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Xóa lỗi cũ
    setErrors({});

    // Validation phía client trước
    if (!validateForm()) {
      toast.error("Vui lòng kiểm tra lại các trường dữ liệu.");
      // Scroll đến trường lỗi đầu tiên
      const firstErrorField = document.querySelector('.border-red-500');
      if (firstErrorField) {
        firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setLoading(true);

    try {
      // Tự động set username và password = student_id nếu để trống
      const username = user.username?.trim() || user.student_id?.trim() || "";
      const password = user.password?.trim() || user.student_id?.trim() || "";

      if (!username) {
        toast.error("MSSV/ MSCT là bắt buộc. Nếu không nhập tên đăng nhập, hệ thống sẽ tự động lấy từ MSSV/ MSCT.");
        setLoading(false);
        return;
      }

      if (!password) {
        toast.error("MSSV/ MSCT là bắt buộc. Nếu không nhập mật khẩu, hệ thống sẽ tự động lấy từ MSSV/ MSCT.");
        setLoading(false);
        return;
      }

      // Upload ảnh nếu có
      let avatarUrl = null;
      if (avatarFile) {
        avatarUrl = await uploadAvatar();
        if (!avatarUrl) {
          setLoading(false);
          return;
        }
      }

      // Chuẩn bị data để gửi
      const submitData = {
        ...user,
        username: username, // Tự động = MSSV
        password: password, // Tự động = MSSV
        student_id: user.student_id || null,
        date_of_birth: user.date_of_birth || null,
        phone: user.phone || null,
        avatar_url: avatarUrl || null,
        faculty_id: user.faculty_id || null,
        major_id: user.major_id || null,
        class_id: user.class_id || null,
        gender: user.gender,
        role_id: user.role_id ? Number(user.role_id) : null,
      };

      const res = await UserApi.createUser(submitData);

      if (res.success === true) {
        toast.success(res.message || "Thêm người dùng thành công");
        navigate("/dashboard/users");
      } else {
        // Nếu response không thành công nhưng không throw error
        const errorMessage = res.message || res.error || "Có lỗi xảy ra, vui lòng thử lại.";
        toast.error(errorMessage);
      }
    } catch (error) {
      if (error.response) {
        if (error.response.status === 422) {
          // Validation errors - hiển thị lỗi từng trường
          const responseData = error.response.data || {};
          const validationErrors = responseData.errors || {};
          
          // Set errors để hiển thị trên form
          setErrors(validationErrors);
          
          // Hiển thị toast với danh sách lỗi cụ thể
          const errorFields = Object.keys(validationErrors);
          if (errorFields.length > 0) {
            const firstError = validationErrors[errorFields[0]];
            const firstErrorMessage = Array.isArray(firstError) ? firstError[0] : firstError;
            
            // Hiển thị tất cả lỗi trong toast (nếu có nhiều lỗi)
            if (errorFields.length === 1) {
              toast.error(firstErrorMessage, {
                duration: 5000,
              });
            } else {
              const allErrors = errorFields.map(field => {
                const fieldError = validationErrors[field];
                const fieldLabel = getFieldLabel(field);
                const errorMsg = Array.isArray(fieldError) ? fieldError[0] : fieldError;
                return `${fieldLabel}: ${errorMsg}`;
              }).join('\n');
              
              toast.error(`Có ${errorFields.length} lỗi:\n${allErrors}`, {
                duration: 6000,
              });
            }
            
            // Scroll đến trường lỗi đầu tiên
            setTimeout(() => {
              const firstErrorField = document.querySelector('.border-red-500');
              if (firstErrorField) {
                firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }, 100);
          } else {
            // Nếu không có errors object, hiển thị message chung
            const errorMessage = error.response.data?.message || "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.";
            toast.error(errorMessage);
          }
        } else if (error.response.data?.message) {
          toast.error(error.response.data.message);
        } else if (error.response.data?.error) {
          toast.error(error.response.data.error);
        } else {
          toast.error(`Lỗi ${error.response.status}: Thêm thất bại do lỗi hệ thống.`);
        }
      } else if (error.message) {
        toast.error(error.message);
      } else {
        toast.error("Thêm thất bại do lỗi hệ thống.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Thêm người dùng mới</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Thông tin cá nhân */}
            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Thông tin cá nhân</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-1 font-medium text-gray-700">Tên đăng nhập</label>
                  <input
                    type="text"
                    name="username"
                    value={user.username}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.username 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                    placeholder="Nếu để trống sẽ tự động lấy từ MSSV/ MSCT"
                  />
                  {errors.username && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.username) ? errors.username[0] : errors.username}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium text-gray-700">Mật khẩu</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={user.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`w-full border rounded-lg px-4 py-2 pr-10 focus:outline-none focus:ring-2 ${
                        errors.password 
                          ? "border-red-500 focus:ring-red-500" 
                          : "border-gray-300 focus:ring-blue-500"
                      }`}
                      placeholder="Nếu để trống sẽ tự động lấy từ MSSV/ MSCT"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.password) ? errors.password[0] : errors.password}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium text-gray-700">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={user.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.email 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                    required
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.email) ? errors.email[0] : errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium text-gray-700">MSSV/ MSCT *</label>
                  <input
                    type="text"
                    name="student_id"
                    value={user.student_id}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.student_id 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                    required
                  />
                  {errors.student_id && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.student_id) ? errors.student_id[0] : errors.student_id}</p>
                  )}
                </div>
                <div>
                  <label className="block mb-1 font-medium text-gray-700">Họ và tên *</label>
                  <input
                    type="text"
                    name="full_name"
                    value={user.full_name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.full_name 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                    required
                  />
                  {errors.full_name && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.full_name) ? errors.full_name[0] : errors.full_name}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium text-gray-700">Trạng thái *</label>
                  <select
                    name="status"
                    value={user.status}
                    onChange={handleChange}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.status 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                    required
                  >
                    <option value={1}>Active</option>
                    <option value={0}>Inactive</option>
                  </select>
                  {errors.status && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.status) ? errors.status[0] : errors.status}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium text-gray-700">Giới tính *</label>
                  <select
                    name="gender"
                    value={user.gender}
                    onChange={handleChange}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.gender 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                    required
                  >
                    <option value="male">Nam</option>
                    <option value="female">Nữ</option>
                    <option value="other">Khác</option>
                  </select>
                  {errors.gender && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.gender) ? errors.gender[0] : errors.gender}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium text-gray-700">Vai trò *</label>
                  <select
                    name="role_id"
                    value={user.role_id}
                    onChange={handleChange}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.role_id 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                    required
                  >
                    {!roles.length && <option value="">Đang tải vai trò...</option>}
                    {roles.map((role) => (
                      <option key={role.role_id} value={role.role_id}>
                        {role.role_name}
                      </option>
                    ))}
                  </select>
                  {errors.role_id && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.role_id) ? errors.role_id[0] : errors.role_id}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium text-gray-700">Ngày sinh</label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={user.date_of_birth}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.date_of_birth 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                  />
                  {errors.date_of_birth && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.date_of_birth) ? errors.date_of_birth[0] : errors.date_of_birth}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium text-gray-700">Số điện thoại</label>
                  <input
                    type="tel"
                    name="phone"
                    value={user.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.phone 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.phone) ? errors.phone[0] : errors.phone}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Section 2: Ảnh đại diện */}
            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Ảnh đại diện</h3>
              <div className="flex flex-col md:flex-row gap-6">
                {/* Preview ảnh */}
                <div className="flex-shrink-0">
                  <div className="w-32 h-32 rounded-lg border-2 border-gray-300 overflow-hidden bg-gray-100 flex items-center justify-center">
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-gray-400 text-center p-4">
                        <Upload size={32} className="mx-auto mb-2" />
                        <span className="text-xs">Chưa có ảnh</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Upload controls */}
                <div className="flex-1 space-y-3">
                  <div>
                    <label className="block mb-1 font-medium text-gray-700">Chọn ảnh từ máy</label>
                    <div className="flex gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                        onChange={handleImageChange}
                        className="hidden"
                        id="avatar-upload"
                      />
                      <label
                        htmlFor="avatar-upload"
                        className={`flex items-center gap-2 px-4 py-2 border rounded-lg cursor-pointer hover:bg-gray-50 transition ${
                          errors.avatar 
                            ? "border-red-500" 
                            : "border-gray-300"
                        }`}
                      >
                        <Upload size={18} />
                        <span>Chọn ảnh</span>
                      </label>
                      {avatarFile && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="flex items-center gap-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition"
                        >
                          <X size={18} />
                          <span>Xóa</span>
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Chấp nhận: JPG, PNG (tối đa 5MB)</p>
                    {errors.avatar && (
                      <p className="mt-1 text-sm text-red-600">{errors.avatar}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Thông tin học tập */}
            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Thông tin học tập</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block mb-1 font-medium text-gray-700">Khoa</label>
                  <select
                    name="faculty_id"
                    value={user.faculty_id}
                    onChange={handleChange}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.faculty_id 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                  >
                    <option value="">Chọn khoa</option>
                    {faculties.map((faculty) => (
                      <option key={faculty.faculty_id} value={faculty.faculty_id}>
                        {faculty.faculty_name}
                      </option>
                    ))}
                  </select>
                  {errors.faculty_id && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.faculty_id) ? errors.faculty_id[0] : errors.faculty_id}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium text-gray-700">Ngành</label>
                  <select
                    name="major_id"
                    value={user.major_id}
                    onChange={handleChange}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.major_id 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                    disabled={!user.faculty_id}
                  >
                    <option value="">Chọn ngành</option>
                    {majors.map((major) => (
                      <option key={major.major_id} value={major.major_id}>
                        {major.major_name}
                      </option>
                    ))}
                  </select>
                  {errors.major_id && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.major_id) ? errors.major_id[0] : errors.major_id}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium text-gray-700">Lớp</label>
                  <select
                    name="class_id"
                    value={user.class_id}
                    onChange={handleChange}
                    className={`w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.class_id 
                        ? "border-red-500 focus:ring-red-500" 
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                    disabled={!user.major_id}
                  >
                    <option value="">Chọn lớp</option>
                    {classes.map((classItem) => (
                      <option key={classItem.class_id} value={classItem.class_id}>
                        {classItem.class_name}
                      </option>
                    ))}
                  </select>
                  {errors.class_id && (
                    <p className="mt-1 text-sm text-red-600">{Array.isArray(errors.class_id) ? errors.class_id[0] : errors.class_id}</p>
                  )}
                </div>

              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white"
                disabled={loading || uploadingImage}
              >
                {loading || uploadingImage ? "Đang xử lý..." : "Thêm người dùng"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dashboard/users")}
                disabled={loading || uploadingImage}
              >
                Hủy
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
