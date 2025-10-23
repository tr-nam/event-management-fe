import React from 'react';
import { CheckCircle, Clock, QrCode, MapPin } from 'lucide-react';

const SuccessPopup = ({ 
    isOpen, 
    onClose, 
    eventTitle, 
    sessions, 
    checkinCode 
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
                {/* Header */}
                <div className="text-center mb-6">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Đăng ký thành công!</h3>
                    <p className="text-gray-600 mb-4">{eventTitle}</p>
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

                {/* Check-in code button */}
                {checkinCode && (
                    <div className="text-center">
                        <button
                            onClick={onClose}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center"
                        >
                            <QrCode className="w-5 h-5 mr-2" />
                            Mã điểm danh của tôi
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SuccessPopup;