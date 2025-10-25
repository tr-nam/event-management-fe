import React from 'react';
import { CheckCircle, Clock, QrCode, MapPin } from 'lucide-react';

const SuccessPopup = ({ 
    isOpen, 
    onClose, 
    eventTitle, 
    sessions,
    qrCode
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
                {/* Header */}
                <div className="text-center mb-6">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Đăng ký thành công!</h3>
                    <p className="text-gray-600 mb-2">{eventTitle}</p>
                    <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Đã được duyệt
                    </div>
                </div>

                {/* Sessions info */}
                <div className="mb-6">
                    <h4 className="font-semibold text-gray-800 mb-3">Thông tin hoạt động:</h4>
                    <div className="space-y-4">
                        {sessions.map((session, index) => (
                            <div key={session.id || index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                <div className="space-y-2">
                                    {/* Session title */}
                                    <h5 className="font-semibold text-gray-900 text-lg mb-2">
                                        {session.title}
                                    </h5>
                                    
                                    {/* Time */}
                                    <div className="flex items-center text-sm text-gray-600 mb-1">
                                        <Clock className="w-4 h-4 mr-2" />
                                        <span>{session.time}</span>
                                    </div>
                                    
                                    {/* Location */}
                                    <div className="flex items-center text-sm text-gray-600">
                                        <MapPin className="w-4 h-4 mr-2" />
                                        <span>{session.location || 'Chưa xác định'}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* QR Code section */}
                {qrCode && (
                    <div className="mb-6 text-center">
                        <h4 className="font-semibold text-gray-800 mb-3">Mã QR Check-in của bạn:</h4>
                        <div className="bg-gray-50 rounded-lg p-4">
                            {qrCode.qr_image_url ? (
                                <img 
                                    src={qrCode.qr_image_url} 
                                    alt="QR Code" 
                                    className="w-32 h-32 mx-auto bg-white rounded border"
                                />
                            ) : (
                                <div className="w-32 h-32 mx-auto bg-white rounded border flex items-center justify-center">
                                    <div className="text-center">
                                        <QrCode className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                                        <div className="text-xs text-gray-500 font-mono">
                                            {qrCode.qr_token?.substring(0, 16)}...
                                        </div>
                                    </div>
                                </div>
                            )}
                            <p className="text-sm text-gray-600 mt-3">
                                Quét mã này tại sự kiện để check-in
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                                Hiệu lực đến: {new Date(qrCode.valid_to).toLocaleString('vi-VN')}
                            </p>
                        </div>
                    </div>
                )}

                {/* Close button */}
                <div className="text-center">
                    <button
                        onClick={onClose}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SuccessPopup;