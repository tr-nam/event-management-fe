import React, { useState } from 'react';
import { X, Eye, EyeOff } from 'lucide-react'; 
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../api/Auth/auth.js'; // Import AuthService

const LoginPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Màu chủ đạo (Tailwind classes)
  const primaryColor = 'bg-sky-700 hover:bg-sky-800'; 
  const primaryTextColor = 'text-sky-700 hover:text-sky-600';

  /**
   * Xử lý sự kiện gửi form đăng nhập
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('Đang đăng nhập với:', { username: formData.username });
      
      // Gọi API đăng nhập
      const result = await authService.login(formData);
      
      if (result.success) {
        console.log('Đăng nhập thành công:', result.data);
        
        // Kiểm tra điều kiện bắt buộc đổi mật khẩu
        if (result.data.requires_password_change) {
          console.log('Chuyển hướng đến trang đổi mật khẩu bắt buộc');
          navigate('/change-password');
        } else {
          console.log('Chuyển hướng đến trang chính');
          navigate('/home');
        }
      }
    } catch (error) {
      console.error('Lỗi đăng nhập:', error);
      setError(error.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  // Cập nhật giá trị form
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-gray-100 font-sans">
      
      {/* Container Card chính */}
      <div className="w-full max-w-md p-6 sm:p-8 bg-white rounded-xl shadow-2xl relative border-2 border-sky-300/50">
        
        {/* Nút đóng */}
        <Link
          to="/"
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition duration-150"
          aria-label="Đóng"
        >
          <X size={24} />
        </Link>

        {/* Logo và Tiêu đề */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-blue-700 tracking-wider mb-2">
            ETDC
          </h1>
          <p className="text-xl font-semibold text-gray-900">
            Chào mừng bạn đến với hệ thống sự kiện
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Đăng nhập ngay
          </p>
        </div>

        {/* Hiển thị lỗi */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Form Đăng nhập */}
        <form onSubmit={handleSubmit}>
          
          {/* Trường Tên đăng nhập */}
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
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-150"
              required
              disabled={loading}
            />
          </div>

          {/* Trường Mật khẩu */}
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

          {/* Ghi nhớ đăng nhập và Quên mật khẩu */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-sky-600 border-gray-300 rounded focus:ring-sky-500"
                disabled={loading}
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900 select-none">
                Ghi nhớ đăng nhập
              </label>
            </div>

            <Link
              to="/forgot-password"
              className={`text-sm font-medium ${primaryTextColor} transition duration-150 ${loading ? 'pointer-events-none opacity-50' : ''}`}
            >
              Quên mật khẩu
            </Link>
          </div>

          {/* Nút Đăng nhập */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-lg font-bold text-white ${primaryColor} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {loading ? (
              <div className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Đang đăng nhập...
              </div>
            ) : (
              'Đăng nhập'
            )}
          </button>
        </form>

        {/* Thông báo debug (có thể xóa sau) */}
        <div className="mt-4 p-2 bg-gray-100 rounded text-xs text-gray-600">
          <p>Debug: {authService.isAuthenticated() ? 'Đã đăng nhập' : 'Chưa đăng nhập'}</p>
          <p>Token: {authService.getToken() ? 'Có' : 'Không'}</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;