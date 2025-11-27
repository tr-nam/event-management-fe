import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import api from "../../api/Auth/auth";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [isSent, setIsSent] = useState(false);
  const navigate = useNavigate();

  const handleSendCode = async () => {
    if (!email) {
      toast.remove();
      return toast.error("Vui lòng nhập email!");
    }

    try {
      const res = await api.sendResetCode(email);

      toast.remove();
      toast.success(res.message);

      if (res.message.includes("Đã gửi")) {
        setIsSent(true);
      }
    } catch (error) {
      toast.remove();
      toast.error("Không thể gửi mã, vui lòng thử lại!");
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    if (!code) {
      toast.remove();
      return toast.error("Vui lòng nhập mã xác nhận!");
    }

    try {
      const res = await api.verifyResetCode({ email, code });

      toast.remove();

      if (res.message.includes("hợp lệ")) {
        toast.success("Mã xác nhận hợp lệ!");

        setTimeout(() => {
          navigate("/confirm-password", {
            state: { email, code },
          });
        }, 1000);
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.remove();
      toast.error("Đã xảy ra lỗi khi xác nhận!");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md mx-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Quên mật khẩu
        </h2>

        <form onSubmit={handleVerify} className="space-y-6">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nhập email của bạn
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="example@gmail.com"
              required
            />
          </div>

          {/* Mã xác nhận (chỉ hiện khi đã gửi mã) */}
          {isSent && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nhập mã xác nhận
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="Nhập mã 6 số"
                required
              />
            </div>
          )}

          <div className="flex justify-between items-center">
            {!isSent ? (
              <button
                type="button"
                onClick={handleSendCode}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              >
                Gửi mã
              </button>
            ) : (
              <button
                type="submit"
                className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
              >
                Xác nhận
              </button>
            )}

            <Link
              to="/login"
              className="text-sm text-blue-500 hover:underline"
            >
              &larr; Quay về
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
