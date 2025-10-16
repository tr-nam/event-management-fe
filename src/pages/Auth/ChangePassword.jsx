import React, { useState } from 'react';
import { X, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from "axios";
import { toast } from "react-hot-toast";

// --- Component con: Input mật khẩu ---
const PasswordInput = ({ id, label, placeholder, value, onChange, show, toggleShow }) => {
  return (
    <div className="mb-6">
      <label htmlFor={id} className="block text-base font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          id={id}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                     focus:outline-none focus:ring-2 focus:ring-sky-500 
                     focus:border-sky-500 pr-12 transition duration-150"
          required
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
          onClick={toggleShow}
          aria-label={show ? `Ẩn ${label}` : `Hiện ${label}`}
        >
          {show ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
    </div>
  );
};

// --- Component chính ---
const ChangePassword = () => {
  const navigate = useNavigate();

  // State mật khẩu
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // State hiển thị mật khẩu
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const primaryColor = 'bg-sky-700 hover:bg-sky-800';
  const linkTextColor = 'text-sky-700 hover:text-sky-600';

  // --- Regex kiểm tra mật khẩu mạnh ---
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{6,}$/;

  // --- Hàm xử lý đổi mật khẩu ---
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Kiểm tra xác nhận mật khẩu
    if (newPassword !== confirmPassword) {
      toast.error("Mật khẩu mới và xác nhận mật khẩu không khớp!");
      return;
    }

    // Kiểm tra trùng mật khẩu
    if (newPassword === oldPassword) {
      toast.error("Mật khẩu mới không được trùng với mật khẩu cũ!");
      return;
    }

    // Kiểm tra mật khẩu mạnh
    if (!passwordRegex.test(newPassword)) {
      toast.error("Mật khẩu phải có ít nhất 6 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt!");
      return;
    }

    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        toast.error("Bạn chưa đăng nhập!");
        navigate("/login");
        return;
      }

      const res = await axios.post(
        "http://localhost:8000/api/change-password",
        { old_password: oldPassword, new_password: newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.status === 200) {
        toast.success(res.data.message || "Đổi mật khẩu thành công!");
        setTimeout(() => navigate("/"), 1500);
      } else {
        toast.error(res.data.message || "Đổi mật khẩu thất bại!");
      }

    } catch (err) {
      console.error("Lỗi đổi mật khẩu:", err);
      const message =
        err.response?.data?.message ||
        "⚠️ Mật khẩu phải có ít nhất 6 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt!";
      toast.error(message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen w-full p-4 font-sans bg-gray-50">
      <div className="w-full max-w-md p-6 sm:p-8 bg-white rounded-xl shadow-2xl relative border-2 border-sky-300/50">
        {/* Nút đóng */}
        <Link
          to="/"
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition duration-150"
          aria-label="Đóng"
        >
          <X size={24} />
        </Link>

        {/* Tiêu đề */}
        <div className="mb-8 mt-2">
          <h1 className="text-3xl font-extrabold text-gray-900">Thay đổi mật khẩu</h1>
          <p className="text-sm text-gray-500 mt-2">Hãy đảm bảo bảo mật tài khoản của bạn</p>
        </div>

        {/* Form đổi mật khẩu */}
        <form onSubmit={handleSubmit}>
          <PasswordInput
            id="old-password"
            label="Mật khẩu cũ"
            placeholder="********"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            show={showOldPassword}
            toggleShow={() => setShowOldPassword(!showOldPassword)}
          />

          <PasswordInput
            id="new-password"
            label="Mật khẩu mới"
            placeholder="********"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            show={showNewPassword}
            toggleShow={() => setShowNewPassword(!showNewPassword)}
          />

          <PasswordInput
            id="confirm-password"
            label="Xác nhận mật khẩu mới"
            placeholder="********"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            show={showConfirmPassword}
            toggleShow={() => setShowConfirmPassword(!showConfirmPassword)}
          />

          <div className="flex justify-end mb-6">
            <Link
              to="/login"
              className={`text-sm font-medium ${linkTextColor} flex items-center transition duration-150`}
            >
              <ArrowLeft size={16} className="mr-1" />
              Quay về
            </Link>
          </div>

          <button
            type="submit"
            className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-lg font-bold text-white ${primaryColor} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition duration-150`}
          >
            Xác nhận
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
