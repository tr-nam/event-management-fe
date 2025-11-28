import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../../api/Auth/auth";
import { Eye, EyeOff, Lock } from "lucide-react";
import { toast } from "react-hot-toast";

const ConfirmPassword = () => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { email, code } = location.state || {};

  // Regex mật khẩu mạnh
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{6,}$/;

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Không có email hoặc code → quay lại
    if (!email || !code) {
      toast.remove();
      toast.error("Thiếu thông tin xác thực. Vui lòng quay lại bước trước.");
      navigate("/forgot-password");
      return;
    }

    // Kiểm tra mật khẩu mạnh
    if (!passwordRegex.test(newPassword)) {
      toast.remove();
      toast.error(
        "Mật khẩu phải ít nhất 6 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt!"
      );
      return;
    }

    // Kiểm tra trùng password
    if (newPassword !== confirmPassword) {
      toast.remove();
      toast.error("Mật khẩu xác nhận không trùng khớp!");
      return;
    }

    try {
      const res = await api.resetPassword({
        email,
        code,
        new_password: newPassword,
      });

      toast.remove();

      if (res.message?.includes("thành công")) {
        toast.success("Đặt lại mật khẩu thành công!");
        setTimeout(() => navigate("/login"), 1200);
      } else {
        toast.error(res.message || "Đặt lại mật khẩu thất bại!");
      }
    } catch (error) {
      toast.remove();
      toast.error("Đã xảy ra lỗi khi đặt lại mật khẩu!");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-sky-200">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Lock className="text-sky-600" size={26} />
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Đặt lại mật khẩu</h2>
              <p className="text-sm text-gray-500">Nhập mật khẩu mới của bạn</p>
            </div>
          </div>

          <Link to="/" className="text-gray-400 hover:text-gray-600 transition-colors">
            ✕
          </Link>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Mật khẩu mới */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mật khẩu mới
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md pr-10 focus:ring-2 focus:ring-sky-500 focus:outline-none"
                placeholder="Nhập mật khẩu mới"
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-3 flex items-center text-gray-500"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Xác nhận mật khẩu */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Xác nhận mật khẩu
            </label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md pr-10 focus:ring-2 focus:ring-sky-500 focus:outline-none"
                placeholder="Nhập lại mật khẩu"
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-3 flex items-center text-gray-500"
                onClick={() => setShowConfirm(!showConfirm)}
              >
                {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Gợi ý mật khẩu mạnh */}
          <div className="text-sm text-gray-500 bg-sky-50 border border-sky-100 p-3 rounded-md">
            Mật khẩu phải có:
            <ul className="list-disc ml-5 mt-1 space-y-1 text-gray-600">
              <li>Ít nhất 6 ký tự</li>
              <li>Chữ hoa và chữ thường</li>
              <li>Ít nhất 1 số</li>
              <li>Ký tự đặc biệt (!, @, #, $, ...)</li>
            </ul>
          </div>

          <button
            type="submit"
            className="w-full py-2 px-4 bg-sky-700 text-white rounded-md font-semibold hover:bg-sky-800 transition-colors"
          >
            Xác nhận
          </button>

          <div className="flex justify-end">
            <Link
              to="/login"
              className="text-sm text-sky-600 hover:underline flex items-center gap-1"
            >
              ← Quay lại đăng nhập
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConfirmPassword;
