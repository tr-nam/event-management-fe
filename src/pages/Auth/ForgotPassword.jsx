import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/Auth/auth";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [isSent, setIsSent] = useState(false);
  const navigate = useNavigate();

  const handleSendCode = async () => {
    if (!email) return alert("Vui lòng nhập email!");
    const res = await api.sendResetCode(email);
    alert(res.message);
    if (res.message.includes("Đã gửi")) setIsSent(true);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!code) return alert("Vui lòng nhập mã xác nhận!");
    const res = await api.verifyResetCode({ email, code });
    if (res.message.includes("hợp lệ")) {
      alert("Mã xác nhận hợp lệ!");
      navigate("/confirm-password", { state: { email, code } });
    } else {
      alert(res.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md mx-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Quên mật khẩu</h2>
        <form onSubmit={handleVerify} className="space-y-6">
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

          <div className="flex justify-between">
            {!isSent ? (
              <button
                type="button"
                onClick={handleSendCode}
                className="px-4 py-2 bg-blue-500 text-white rounded-md"
              >
                Gửi mã
              </button>
            ) : (
              <button
                type="submit"
                className="px-4 py-2 bg-green-500 text-white rounded-md"
              >
                Xác nhận
              </button>
            )}
            <Link to="/login" className="text-sm text-blue-500 hover:underline">
              &larr; Quay về
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
