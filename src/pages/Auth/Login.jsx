import React, { useState, useEffect } from "react";
import { X, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import authService from "../../api/Auth/auth.js";
import { useAuth } from "./AuthContext.jsx";

const getLandingRoute = (access) => {
  const tabs = access?.allowed_tabs || [];
  if (tabs.includes("dashboard")) return "/dashboard";
  if (tabs.includes("events")) return "/dashboard/events";
  if (tabs.includes("volunteers")) return "/dashboard/volunteers";
  if (tabs.includes("banners")) return "/dashboard/banners";
  if (tabs.includes("notification")) return "/dashboard/notification";
  if (tabs.includes("users")) return "/dashboard/users";
  return "/";
};

const LoginPage = () => {
  const navigate = useNavigate();
  const { login: authLogin, isAuthenticated } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);

  const primaryColor = 'bg-sky-700 hover:bg-sky-800';
  const primaryTextColor = 'text-sky-700 hover:text-sky-600';

  // Nếu đã đăng nhập → chuyển hướng
  useEffect(() => {
    const token = authService.getToken();
    if (isAuthenticated && token) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Xử lý đăng nhập
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await authLogin(formData);

      if (result?.token && result?.user) {
        const mustChangePassword = Boolean(result.user.must_change_password);
        const landingRoute = getLandingRoute(result.access ?? result.user?.access);

        toast.remove(); // 🔥 Ngăn spam toast
        toast.success('Đăng nhập thành công 🎉', {
          style: {
            borderRadius: '10px',
            background: '#f0f9ff',
            color: '#0369a1',
            fontWeight: 600,
          },
          iconTheme: {
            primary: "#0ea5e9",
            secondary: "#fff",
          },
        });

        setTimeout(() => {
          const targetRoute = mustChangePassword ? "/change-password" : landingRoute;
          navigate(targetRoute);
        }, 1000);
      } else {
        toast.remove();
        toast.error(result?.message || 'Đăng nhập thất bại, vui lòng thử lại.', {
          style: {
            borderRadius: "10px",
            background: "#fee2e2",
            color: "#991b1b",
            fontWeight: 600,
          },
        });
      }
    } catch (err) {
      toast.remove();
      toast.error(err.message || 'Lỗi đăng nhập, vui lòng thử lại.', {
        style: {
          borderRadius: "10px",
          background: "#fee2e2",
          color: "#991b1b",
          fontWeight: 600,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-gray-100 font-sans">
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
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold text-blue-700 mb-2">
            <img src="/images/logo.png" alt="Logo" className="h-10 w-auto inline-block" />
          </h1>
          <p className="text-lg font-semibold text-gray-900">Hệ thống sự kiện trường học</p>
          <p className="text-sm text-gray-500 mt-1">Đăng nhập để tiếp tục</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div className="mb-6">
            <label htmlFor="username" className="block text-base font-medium text-gray-700 mb-2">
              Tên đăng nhập
            </label>
            <input
              type="text"
              id="username"
              placeholder="Tên đăng nhập"
              value={formData.username}
              onChange={(e) => handleInputChange('username', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              required
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label htmlFor="password" className="block text-base font-medium text-gray-700 mb-2">
              Mật khẩu
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="********"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 pr-12"
                required
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                disabled={loading}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Forgot password */}
          <div className="flex justify-end mb-8">
            <Link
              to="/forgot-password"
              className={`text-sm font-medium ${primaryTextColor} ${
                loading ? 'pointer-events-none opacity-50' : ''
              }`}
            >
              Quên mật khẩu?
            </Link>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full flex justify-center py-3 px-4 rounded-lg text-lg font-bold text-white ${primaryColor} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:opacity-50`}
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
