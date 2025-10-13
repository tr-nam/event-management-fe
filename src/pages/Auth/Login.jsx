import React, { useState } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
// KHÔNG DÙNG TRỰC TIẾP authService.login nữa, nhưng vẫn cần để debug/getToken
import authService from '../../api/Auth/auth.js'; 
// Đảm bảo đường dẫn này đúng tới file Context của bạn
import { useAuth } from './AuthContext.jsx'; 

const LoginPage = () => {
  const navigate = useNavigate();
  
  // 1. LẤY HÀM LOGIN TỪ CONTEXT
  // Đổi tên biến login thành authLogin để tránh nhầm lẫn với hàm login trong context
  const { login: authLogin } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Màu chủ đạo
  const primaryColor = 'bg-sky-700 hover:bg-sky-800';
  const primaryTextColor = 'text-sky-700 hover:text-sky-600';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 2. SỬ DỤNG HÀM LOGIN ĐÃ BỌC
      const result = await authLogin(formData); // Gọi hàm login từ Context
      console.log('API login response:', result);

      // Kiểm tra nếu API trả token
      if (result?.token && result?.user) {
        // *** XÓA DÒNG NÀY ***
        // authService.setToken(result.token); 
        // -> Context đã tự động setToken và cập nhật trạng thái isLoggedIn.

        const mustChangePassword = Boolean(result.user.must_change_password);
        console.log('mustChangePassword:', mustChangePassword);

        if (mustChangePassword) {
            console.log('Điều hướng đến /change-password');
            navigate('/change-password');
        } else {
            console.log('Điều hướng đến /home');
            // Sau khi điều hướng, Header sẽ cập nhật ngay lập tức do trạng thái Context đã thay đổi
            navigate('/'); 
        }

      } else {
        setError(result?.message || 'Đăng nhập thất bại, vui lòng thử lại.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Lỗi đăng nhập, vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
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

        {/* Logo và tiêu đề */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold text-blue-700 tracking-wider mb-2">
                       <img
                            src="/images/logo.png"
                            alt="Logo"
                            className="h-8 sm:h-10 w-auto"
                        />
          </h1>
          <p className="text-xl font-semibold text-gray-900">
            Hệ thống sự kiện trường học
          </p>
          <p className="text-sm text-gray-500 mt-1">Đăng nhập để tiếp tục</p>
        </div>

        {/* Hiển thị lỗi */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Form đăng nhập */}
        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div className="mb-6">
            <label
              htmlFor="username"
              className="block text-base font-medium text-gray-700 mb-2"
            >
              Tên đăng nhập
            </label>
            <input
              type="text"
              id="username"
              placeholder="Tên đăng nhập"
              value={formData.username}
              onChange={(e) => handleInputChange('username', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-150"
              required
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div className="mb-6">
            <label
              htmlFor="password"
              className="block text-base font-medium text-gray-700 mb-2"
            >
              Mật khẩu
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="********"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 pr-12 transition duration-150"
                required
                disabled={loading}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                disabled={loading}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Ghi nhớ + quên mật khẩu */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-sky-600 border-gray-300 rounded focus:ring-sky-500"
                disabled={loading}
              />
              <label
                htmlFor="remember-me"
                className="ml-2 block text-sm text-gray-900 select-none"
              >
                Ghi nhớ đăng nhập
              </label>
            </div>

            <Link
              to="/forgot-password"
              className={`text-sm font-medium ${primaryTextColor} transition duration-150 ${loading ? 'pointer-events-none opacity-50' : ''}`}
            >
              Quên mật khẩu?
            </Link>
          </div>

          {/* Nút đăng nhập */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-lg font-bold text-white ${primaryColor} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {loading ? (
              <div className="flex items-center">
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Đang đăng nhập...
              </div>
            ) : (
              'Đăng nhập'
            )}
          </button>
        </form>

        {/* Debug */}
        <div className="mt-4 p-2 bg-gray-100 rounded text-xs text-gray-600">
          <p>
            Trạng thái: {authService.isAuthenticated() ? 'Đã đăng nhập' : 'Chưa đăng nhập'}
          </p>
          <p>Token: {authService.getToken() ? 'Có' : 'Không'}</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
