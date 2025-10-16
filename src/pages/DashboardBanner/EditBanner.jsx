import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom"; // Import useNavigate và useParams
import { CheckCircle, XCircle, ChevronLeft } from "lucide-react";

// --- SIMPLE BUTTON COMPONENT (Tái sử dụng) ---
// Thay thế cho @/components/ui/button.jsx nếu không import được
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

// --- CUSTOM MODAL COMPONENT (Tái sử dụng) ---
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

// --- GIẢ LẬP DỮ LIỆU BANNER (Chỉ phục vụ cho giao diện FE) ---
const fetchBannerById = (id) => {
    // Dữ liệu giả lập cho ID 1 và 2
    const data = {
        '1': { title: "Khuyến Mãi Tết 2024", desc: "Giảm giá lớn nhân dịp Tết Nguyên Đán...", link: "https://example.com/tet-2024", status: true, image_url: "https://via.placeholder.com/600x200.png?text=Banner+ID+1" },
        '2': { title: "Sản Phẩm Mới Mùa Xuân", desc: "Ra mắt bộ sưu tập sản phẩm mới", link: "https://example.com/new-spring", status: false, image_url: "https://via.placeholder.com/600x200.png?text=Banner+ID+2" },
        // Fallback cho các ID khác
        'default': { title: "Banner Mẫu", desc: "Mô tả banner mặc định.", link: "https://example.com/default", status: true, image_url: "https://via.placeholder.com/600x200.png?text=Banner+Default" },
    };
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve(data[id] || data['default']);
        }, 500); // Giả lập độ trễ tải 500ms
    });
};

const EditBanner = () => {
    // Lấy ID từ URL
    const { id } = useParams();
    const navigate = useNavigate();

    // State quản lý form
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");
    const [link, setLink] = useState("");
    const [status, setStatus] = useState(false);
    const [currentImageUrl, setCurrentImageUrl] = useState(null); // URL ảnh hiện tại từ DB

    // State cho việc tải ảnh mới
    const [newImage, setNewImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // State quản lý Modal thông báo
    const [showModal, setShowModal] = useState(false);
    const [modalMessage, setModalMessage] = useState({ type: 'success', text: '' });

    // ----------------------------------------------------------------------
    // LOGIC TẢI DỮ LIỆU FE GIẢ LẬP
    // ----------------------------------------------------------------------
    useEffect(() => {
        setIsLoading(true);
        fetchBannerById(id).then(data => {
            // Điền dữ liệu vào form
            setTitle(data.title);
            setDesc(data.desc);
            setLink(data.link);
            setStatus(data.status);
            setCurrentImageUrl(data.image_url);
            setIsLoading(false);
        });

        // Cleanup function cho Object URL nếu người dùng thoát trang
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [id]);

    // Xử lý upload ảnh mới
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                setModalMessage({ type: 'error', text: "Vui lòng chọn tệp hình ảnh hợp lệ." });
                setShowModal(true);
                e.target.value = null;
                return;
            }

            setNewImage(file);
            // Tạo preview mới
            if (preview) URL.revokeObjectURL(preview); // Giải phóng URL cũ
            setPreview(URL.createObjectURL(file));
        } else {
            setNewImage(null);
            if (preview) URL.revokeObjectURL(preview);
            setPreview(null);
        }
    };

    // Xử lý nút Cập nhật (Chỉ cần console.log cho FE)
    const handleSubmit = (e) => {
        e.preventDefault();

        if (!title || !desc || !link) {
            setModalMessage({ type: 'error', text: "Vui lòng nhập đầy đủ Tiêu đề, Mô tả và Đường dẫn liên kết!" });
            setShowModal(true);
            return;
        }

        console.log(`[FE LOG] Đã bấm nút Cập nhật cho Banner ID: ${id}`);

        setModalMessage({
            type: 'success',
            text: `Giao diện đã mô phỏng việc CẬP NHẬT Banner ID ${id} thành công!`
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[400px] text-lg font-medium text-indigo-600">
                Đang tải dữ liệu Banner ID {id}...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8 font-['Inter', sans-serif]">
            <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl p-6 sm:p-8">
                {/* Tiêu đề */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-1">
                        Chỉnh sửa banner (ID: {id})
                    </h2>
                    <p className="text-sm text-gray-500">
                        Chỉnh sửa thông tin banner hiện tại và cập nhật.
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
                            type="text"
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
                            type="url"
                            placeholder="https://example.com/promotion-landing-page"
                            value={link}
                            onChange={(e) => setLink(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-150"
                        />
                    </div>

                    {/* Ảnh Banner (Upload Input) */}
                    <div>
                        <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700 mb-2">
                            Ảnh Banner
                        </label>

                        <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-center hover:border-indigo-500 transition duration-150 cursor-pointer">

                            {/* Hiển thị ảnh hiện tại hoặc ảnh preview mới */}
                            {(preview || currentImageUrl) ? (
                                <div className="w-full max-w-lg mb-3">
                                    <p className="text-xs text-gray-500 mb-1 font-semibold">
                                        Ảnh hiện tại:
                                    </p>
                                    <img
                                        src={preview || currentImageUrl}
                                        alt="Ảnh xem trước banner"
                                        className="w-full h-48 object-cover rounded-md shadow-md border"
                                    />
                                    <p className="text-xs text-gray-400 mt-2">
                                        {preview ? "Đã chọn ảnh mới (Bấm để đổi)" : "Bấm để đổi ảnh khác"}
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* Icon ảnh mặc định khi không có ảnh */}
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
                                        Nhấn để tải lên ảnh mới
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        PNG, JPG, JPEG • Tối đa 5MB
                                    </p>
                                </>
                            )}
                            {/* Input type="file" ẩn */}
                            <input
                                id="image-upload"
                                type="file"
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
                                Banner sẽ hiển thị ngay lập tức trên website khi cập nhật.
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
                            onClick={() => navigate(-1)} // Quay lại trang trước
                            className="shadow-sm"
                        >
                            <ChevronLeft size={16} className="mr-1" /> Quay lại
                        </SimpleButton>
                        {/* Nút Lưu (Cập nhật) */}
                        <SimpleButton type="submit" variant="default" className="shadow-lg bg-green-600 hover:bg-green-700">
                            ✅ Cập nhật Banner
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

export default EditBanner;