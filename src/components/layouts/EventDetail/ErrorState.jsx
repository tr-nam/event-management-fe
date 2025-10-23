import { Link } from 'react-router-dom';

/**
 * Component hiển thị trạng thái lỗi
 * @param {string} error - Thông báo lỗi
 */
export default function ErrorState({ error }) {
    return (
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
            <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-800 mb-4">
                    {error || 'Không tìm thấy sự kiện'}
                </h1>
                <Link to="/" className="text-blue-600 hover:text-blue-800">
                    ← Quay lại trang chủ
                </Link>
            </div>
        </div>
    );
}
