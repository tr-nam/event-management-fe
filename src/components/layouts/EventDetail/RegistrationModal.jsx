import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Component modal đăng ký tham gia sự kiện
 * @param {boolean} isOpen - Trạng thái mở/đóng modal
 * @param {Function} onClose - Callback đóng modal
 * @param {Object} event - Thông tin sự kiện
 * @param {Array} sessions - Danh sách phiên sự kiện
 * @param {Function} onSubmit - Callback xác nhận đăng ký
 * @param {boolean} submitting - Trạng thái đang gửi
 */
export default function RegistrationModal({ 
    isOpen, 
    onClose, 
    event, 
    sessions, 
    onSubmit, 
    submitting 
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay đen mờ */}
            <div className="absolute inset-0 bg-black/40" onClick={onClose} />
            
            {/* Modal content */}
            <div className="relative bg-white w-full max-w-sm rounded-xl shadow-xl p-4">
                {/* Header modal */}
                <div className="flex items-center justify-between mb-3">
                    <h4 className="text-base font-bold text-gray-800">Chọn phiên để đăng ký</h4>
                    <button 
                        onClick={onClose} 
                        className="p-1 rounded-full hover:bg-gray-100"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Thông tin sự kiện và các phiên */}
                <div className="mb-4">
                    <h5 className="font-semibold text-gray-800 mb-2">{event?.title}</h5>
                    <p className="text-sm text-gray-600 mb-3">
                        Bạn sẽ đăng ký tham gia tất cả các phiên của sự kiện này:
                    </p>
                </div>

                {/* Danh sách các phiên sẽ được đăng ký */}
                <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-1">
                    {sessions.map((session) => (
                        <div 
                            key={session.id} 
                            className="flex items-start gap-2 p-3 rounded-lg border border-gray-200 bg-gray-50"
                        >
                            <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0"></div>
                            <div className="flex-1">
                                <div className="text-sm font-semibold text-gray-800">{session.title}</div>
                                <div className="text-xs text-gray-500">{session.desc}</div>
                            </div>
                            <div className="text-xs font-bold text-gray-800">{session.time}</div>
                        </div>
                    ))}
                </div>
                
                {/* Các nút hành động */}
                <div className="mt-4 flex items-center justify-end gap-2">
                    <Button 
                        onClick={onClose} 
                        variant="outline" 
                        className="border-gray-300 text-sm px-4 py-2"
                    >
                        Hủy
                    </Button>
                    <Button 
                        onClick={onSubmit} 
                        disabled={submitting} 
                        className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2"
                    >
                        {submitting ? 'Đang gửi...' : 'Xác nhận đăng ký'}
                    </Button>
                </div>
            </div>
        </div>
    );
}
