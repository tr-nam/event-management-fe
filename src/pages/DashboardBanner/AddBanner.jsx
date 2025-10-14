import React, { useState } from "react";
// Thêm useNavigate từ react-router-dom
import { CheckCircle, XCircle, ChevronLeft } from "lucide-react";
// ĐẢM BẢO BẠN ĐÃ CÓ IMPORT NÀY TRONG DỰ ÁN CỦA BẠN:
// import { useNavigate } from 'react-router-dom';

// --- SIMPLE BUTTON COMPONENT (Thay thế cho @/components/ui/button.jsx) ---
const SimpleButton = ({ children, onClick, variant = "default", type = "button", className = "" }) => {
  let baseClasses = "inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none px-4 py-2";
  let variantClasses = "";

  switch (variant) {
    case "destructive":
      variantClasses = "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500";
      break;
    case "outline":
      variantClasses = "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-gray-300";
      break;
    case "ghost":
      variantClasses = "text-gray-700 hover:bg-gray-100 focus:ring-gray-300";
      break;
    case "default":
    default:
      variantClasses = "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500";
      break;
  }

  return (
      <button
          type={type}
          onClick={onClick}
          className={`${baseClasses} ${variantClasses} ${className}`}
      >
        {children}
      </button>
  );
};
// --- END SIMPLE BUTTON COMPONENT ---

// --- CUSTOM MODAL COMPONENT ---
const MessageModal = ({ show, onClose, type, message }) => {
  if (!show) return null;

  const isSuccess = type === 'success';
  const icon = isSuccess ? <CheckCircle size={24} className="text-green-600" /> : <XCircle size={24} className="text-red-600" />;
  const title = isSuccess ? "Thành công" : "Lỗi";
  const bgColor = isSuccess ? "border-green-300" : "border-red-300";

  return (
      <div className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex justify-center items-center p-4">
        <div className={`bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 border-t-4 ${bgColor} transition-transform transform scale-100`}>
          <div className="flex items-center space-x-3 mb-4">
            {icon}
            <h3 className="text-xl font-bold text-gray-800">{title}</h3>
          </div>
          <p className="text-gray-600 text-sm mb-6">{message}</p>
          <div className="flex justify-end">
            <SimpleButton
                type="button"
                variant={isSuccess ? "default" : "destructive"}
                onClick={onClose}
            >
              Đóng
            </SimpleButton>
          </div>
        </div>
      </div>
  );
};
// --- END CUSTOM MODAL COMPONENT ---

// ----------------------------------------------------------------------
// GIẢ SỬ BẠN IMPORT useNavigate NHƯ SAU:
// import { useNavigate } from 'react-router-dom';
// Vì tôi không thể tự động thêm import vào file của bạn, tôi sẽ khai báo nó giả định.
// Bạn phải đảm bảo đã import nó từ 'react-router-dom'.
// ----------------------------------------------------------------------

// Khai báo một hook giả định cho mục đích minh họa
// THỰC TẾ TRONG DỰ ÁN CỦA BẠN: BỎ QUA HOOK GIẢ ĐỊNH NÀY VÀ DÙNG useNavigate THẬT
const useNavigate = () => {
  // Trong môi trường thực tế, đây là hook thật
  return (step) => {
    if (step === -1) {
      console.log("Đã gọi navigate(-1): Quay lại trang trước đó.");
      window.history.back(); // Sử dụng history.back() như một fallback/minh họa
    }
    // Thêm logic navigate khác nếu cần
  };
};


const AddBanner = () => {
  // KHAI BÁO HOOK ĐIỀU HƯỚNG
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [link, setLink] = useState("");
  const [status, setStatus] = useState(true);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  // State quản lý Modal thông báo
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState({ type: 'success', text: '' });


  // Xử lý upload ảnh
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Kiểm tra loại file cơ bản
      if (!file.type.startsWith('image/')) {
        setModalMessage({
          type: 'error',
          text: "Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, JPEG)."
        });
        setShowModal(true);
        e.target.value = null; // Xóa file đã chọn
        return;
      }

      setImage(file);
      setPreview(URL.createObjectURL(file));
    } else {
      setImage(null);
      setPreview(null);
    }
  };

  // Xử lý nút Lưu
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title || !desc || !link || !image) {
      setModalMessage({
        type: 'error',
        text: "Vui lòng nhập đầy đủ Tiêu đề, Mô tả, Đường dẫn liên kết, và Ảnh Banner!"
      });
      setShowModal(true);
      return;
    }

    const bannerData = {
      title,
      desc,
      link,
      status,
      // Trong môi trường thực tế, bạn sẽ upload image lên server và lưu URL tại đây.
      // Tạm thời dùng tên file để minh họa.
      imageName: image.name,
    };

    console.log("Banner vừa thêm:", bannerData);
    setModalMessage({
      type: 'success',
      text: `Banner "${title}" đã được lưu thành công! (Xem chi tiết trong Console Log)`
    });
    setShowModal(true);

    // Xóa form (tùy chọn)
    setTitle("");
    setDesc("");
    setLink("");
    setStatus(true);
    setImage(null);
    if (preview) URL.revokeObjectURL(preview); // Giải phóng URL Object
    setPreview(null);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  return (
      <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8 font-['Inter', sans-serif]">
        <style>{`
        /* Custom Tailwind Configuration for "Inter" font */
        .font-inter { font-family: 'Inter', sans-serif; }
      `}</style>
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl p-6 sm:p-8">
          {/* Tiêu đề */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-1">
              Thêm banner mới
            </h2>
            <p className="text-sm text-gray-500">
              Điền vào các trường bên dưới để tạo một banner quảng cáo mới.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Tiêu đề banner */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Tiêu đề Banner <span className="text-red-500">*</span>
              </label>
              <input
                  id="title"
                  type="text" // Đã xác nhận là input text
                  placeholder="Ví dụ: Khuyến mãi Tết 2024"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-150"
              />
            </div>

            {/* Mô tả */}
            <div>
              <label htmlFor="desc" className="block text-sm font-medium text-gray-700 mb-1">
                Mô tả Banner <span className="text-red-500">*</span>
              </label>
              <textarea
                  id="desc"
                  placeholder="Mô tả ngắn gọn: Giảm giá 50% cho tất cả sản phẩm mùa xuân."
                  rows="3"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-150 resize-y"
              ></textarea>
            </div>

            {/* Đường dẫn liên kết */}
            <div>
              <label htmlFor="link" className="block text-sm font-medium text-gray-700 mb-1">
                Đường dẫn liên kết <span className="text-red-500">*</span>
              </label>
              <input
                  id="link"
                  type="url" // Đã xác nhận là input url
                  placeholder="https://example.com/promotion-landing-page"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-150"
              />
            </div>

            {/* Ảnh Banner (Upload Input) */}
            <div>
              <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700 mb-2">
                Ảnh Banner <span className="text-red-500">*</span>
              </label>

              <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:border-indigo-500 transition duration-150 cursor-pointer">
                {preview ? (
                    <img
                        src={preview}
                        alt="Ảnh xem trước banner"
                        // Hạn chế chiều cao, dùng object-cover để ảnh trông đẹp hơn
                        className="w-full max-w-lg h-48 object-cover rounded-md mb-3 shadow-md"
                    />
                ) : (
                    <>
                      <div className="bg-gray-100 rounded-full p-4 mb-3">
                        <svg
                            className="w-8 h-8 text-gray-500"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                        >
                          <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-12 1h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                      <p className="text-sm text-gray-500 font-semibold">
                        Nhấn để tải lên hoặc kéo thả tệp
                      </p>
                      <p className="text-xs text-gray-400">
                        PNG, JPG, JPEG • Tối đa 5MB • 1920x1080px khuyến nghị
                      </p>
                    </>
                )}
                {/* Input type="file" ẩn */}
                <input
                    id="image-upload"
                    type="file" // Đây là input upload duy nhất
                    accept="image/png, image/jpeg, image/jpg"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </div>

            {/* Hiển thị banner toggle */}
            <div className="flex items-center justify-between pt-4">
              <div className="flex flex-col">
                <label className="text-sm font-medium text-gray-700">
                  Hiển thị Banner
                </label>
                <p className="text-xs text-gray-500 max-w-xs">
                  Banner sẽ hiển thị ngay lập tức trên website khi lưu (chức năng minh họa).
                </p>
              </div>
              {/* Toggle Switch */}
              <label className="flex items-center cursor-pointer">
                <input
                    type="checkbox"
                    className="sr-only"
                    checked={status}
                    onChange={(e) => setStatus(e.target.checked)}
                />
                <div
                    className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors duration-200 shadow-inner ${
                        status ? "bg-indigo-600" : "bg-gray-300"
                    }`}
                >
                  <div
                      className={`bg-white w-4 h-4 rounded-full shadow transform transition-transform duration-200 ${
                          status ? "translate-x-4" : "translate-x-0"
                      }`}
                  />
                </div>
              </label>
            </div>

            {/* Nút hành động */}
            <div className="flex justify-between pt-6 border-t mt-6">
              {/* Nút Quay lại */}
              <SimpleButton
                  type="button"
                  variant="outline"
                  // Cập nhật onClick để dùng navigate(-1)
                  onClick={() => navigate(-1)}
                  className="shadow-sm"
              >
                <ChevronLeft size={16} className="mr-1" /> Quay lại
              </SimpleButton>
              {/* Nút Lưu */}
              <SimpleButton type="submit" variant="default" className="shadow-lg bg-indigo-600 hover:bg-indigo-700">
                💾 Lưu Banner
              </SimpleButton>
            </div>
          </form>
        </div>

        {/* Modal hiển thị thông báo */}
        <MessageModal
            show={showModal}
            onClose={handleCloseModal}
            type={modalMessage.type}
            message={modalMessage.text}
        />
      </div>
  );
};

export default AddBanner;