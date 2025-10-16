import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../../api/Auth/auth";
import { Eye, EyeOff } from "lucide-react";
import { Toaster, toast } from "react-hot-toast"; // ✅ thêm thư viện toast

const ConfirmPassword = () => {
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { email, code } = location.state || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !code) {
      toast.error("Thiếu thông tin xác thực. Vui lòng quay lại bước trước.");
      navigate("/forgot-password");
      return;
    }

    try {
      const res = await api.resetPassword({ email, code, new_password: newPassword });
      if (res.message.includes("thành công")) {
        toast.success(res.message);
        setTimeout(() => navigate("/login"), 1200);
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error("Đã xảy ra lỗi khi đặt lại mật khẩu!");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
    
      

      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md mx-4">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Đặt lại mật khẩu</h2>
            <p className="text-sm text-gray-500">Nhập mật khẩu mới của bạn</p>
          </div>
          <Link
            to="/"
            className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            ✕
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mật khẩu mới
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md pr-10"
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

          <button
            type="submit"
            className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Xác nhận
          </button>

          <div className="flex justify-end">
            <Link to="/login" className="text-sm text-blue-500 hover:underline">
              &larr; Quay lại đăng nhập
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConfirmPassword;
