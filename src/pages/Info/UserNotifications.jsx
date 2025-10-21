import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { Clock, Mail, CheckCircle, XOctagon, ChevronLeft, ChevronRight, Bell, Zap, Settings, Shield, Home, ChevronDown, ChevronUp } from "lucide-react";
import userNotificationApi from "@/api/Notifications/usernotifications"; 
import authApi from "@/api/Auth/auth"; 
import { useNavigate } from "react-router-dom"; // Giả định dùng react-router-dom

// Hàm ánh xạ notifications_type sang icon và màu sắc
const getTypeVisuals = (type) => {
    switch (type) {
        case 'Hệ thống':
        case 'general':
        case 'system':
            return { icon: Shield, color: 'text-indigo-500 bg-indigo-50' };
        case 'Sự kiện':
            return { icon: Zap, color: 'text-yellow-600 bg-yellow-50' };
        case 'Bảo trì':
            return { icon: Settings, color: 'text-red-500 bg-red-50' };
        default:
            return { icon: Bell, color: 'text-gray-500 bg-gray-50' };
    }
};

const UserNotifications = () => {
    const navigate = useNavigate();
    const [currentUserId, setCurrentUserId] = useState(null); 
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
    const [currentPage, setCurrentPage] = useState(1);
    const [expandedId, setExpandedId] = useState(null);

    const toggleExpand = (id) => {
        setExpandedId(prevId => (prevId === id ? null : id));
    };

    useEffect(() => {
        const getUserId = async () => {
            const profileRes = await authApi.getProfile(); 
            if (profileRes.success && profileRes.data.user_id) {
                setCurrentUserId(profileRes.data.user_id);
            } else {
                setLoading(false);
                toast.error("Không xác định được ID người dùng."); 
            }
        };
        getUserId();
    }, []);

    const fetchNotifications = async (page = 1) => {
        if (!currentUserId) return;

        try {
            setLoading(true);
            const res = await userNotificationApi.getUserNotifications(currentUserId, page); 
            
            if (res && res.data) {
                setNotifications(res.data || []);
                setPagination({
                    current_page: res.current_page || 1,
                    last_page: res.last_page || 1,
                    total: res.total || 0,
                });
            } else {
                setNotifications([]);
                setPagination({ current_page: 1, last_page: 1, total: 0 });
            }
        } catch (err) {
            console.error(err);
            toast.error("Không thể tải thông báo. Vui lòng thử lại!");
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (currentUserId) {
            fetchNotifications(currentPage);
        }
    }, [currentUserId, currentPage]);

    const markAsRead = async (userNotificationId) => {
        try {
            await userNotificationApi.markAsRead(userNotificationId);
            toast.success("Đã đánh dấu là đã đọc!");
            
            setNotifications(prev => 
                prev.map(n => 
                    n.user_notification_id === userNotificationId 
                    ? { ...n, user_notifications_is_read: 1 } 
                    : n
                )
            );
        } catch (err) {
            toast.error("Lỗi khi cập nhật trạng thái đọc.");
        }
    };

    const markAllAsRead = async () => {
        if (!currentUserId) return;
        try {
            await userNotificationApi.markAllAsRead(currentUserId);
            toast.success("Đã đánh dấu tất cả là đã đọc!");
            fetchNotifications(currentPage); 

        } catch (err) {
            toast.error("Lỗi khi cập nhật trạng thái đọc.");
        }
    };

    if (loading || currentUserId === null) {
        return <div className="p-6 text-center text-gray-500">Đang tải dữ liệu người dùng và thông báo...</div>;
    }

    const getStatusTag = (item) => {
        if (item.user_notifications_is_read === 1) { 
            return (
                <span className="inline-flex items-center rounded-md bg-gray-200 px-2 py-1 text-xs font-medium text-gray-700">
                    <CheckCircle size={12} className="mr-1" /> Đã đọc
                </span>
            );
        }
        return (
            <span className="inline-flex items-center rounded-md bg-indigo-100 px-2 py-1 text-xs font-semibold text-indigo-700 animate-pulse">
                <Mail size={12} className="mr-1" /> MỚI
            </span>
        );
    };

    const getNotificationType = (type) => {
        if (type === 'general' || type === 'system') return 'Hệ thống';
        return type;
    };
    
    // ⭐️ BỘ LỌC CHÍNH: Lọc bỏ các thông báo ĐÃ THU HỒI (status = 3)
    const activeNotifications = notifications.filter(item => item.status !== 3);
    
    // ⭐️ SỬ DỤNG SỐ LƯỢNG MỤC ĐANG HOẠT ĐỘNG TRÊN TRANG HIỆN TẠI CHO TIÊU ĐỀ
    const activeCountOnPage = activeNotifications.length;


    return (
        <div className="max-w-3xl mx-auto p-4 sm:p-6 bg-gray-50 rounded-2xl shadow-2xl min-h-[600px]">
            {/* Header và Nút Home (Responsive) */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b pb-3">
                
                <div className="flex items-center w-full sm:w-auto">
                    <button
                        onClick={() => navigate('/')} 
                        className="p-2 mr-2 text-gray-500 hover:text-indigo-600 transition duration-200 rounded-full hover:bg-gray-100"
                        title="Về trang chủ"
                    >
                        <Home size={24} />
                    </button>
                    {/* ⭐️ CẬP NHẬT TIÊU ĐỀ */}
                    <h1 className="text-xl sm:text-3xl font-extrabold text-gray-900 truncate">
                        Hộp Thư Thông Báo ({activeCountOnPage} mục)
                    </h1>
                </div>
                
                <button
                    onClick={markAllAsRead}
                    className="mt-3 sm:mt-0 text-sm px-3 py-1 rounded-full bg-indigo-500 text-white hover:bg-indigo-600 transition duration-200 shadow-md w-full sm:w-auto"
                >
                    Đánh dấu tất cả là đã đọc
                </button>
            </div>

            {/* Hiển thị danh sách thông báo */}
            {activeNotifications.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                    <Bell size={64} className="mx-auto text-gray-300 mb-4" />
                    <p className="text-xl font-semibold">Hộp thư của bạn trống rỗng!</p>
                    <p className="text-sm mt-1">Không có thông báo nào để hiển thị lúc này.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {activeNotifications.map((item) => {
                        const isExpanded = item.user_notification_id === expandedId;
                        const typeVisuals = getTypeVisuals(getNotificationType(item.notification?.notifications_type));
                        const Icon = typeVisuals.icon;
                        
                        return (
                            <div
                                key={item.user_notification_id}
                                className={`p-4 rounded-xl shadow-lg border-l-4 transition duration-300 cursor-pointer
                                    ${item.user_notifications_is_read === 1
                                        ? 'bg-white border-gray-200 hover:shadow-md' 
                                        : 'bg-indigo-50 border-indigo-500 hover:shadow-xl hover:scale-[1.01] transform'}`}
                                onClick={() => toggleExpand(item.user_notification_id)} 
                            >
                                <div className="flex items-start">
                                    {/* Icon Lớn */}
                                    <div className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mr-3 sm:mr-4 
                                        ${item.user_notifications_is_read === 1 ? 'bg-gray-200 text-gray-500' : typeVisuals.color}`}>
                                        <Icon size={24} />
                                    </div>

                                    {/* Tiêu đề & Nội dung Tóm tắt/Mở rộng */}
                                    <div className="flex-grow min-w-0">
                                        <div className="flex items-center justify-between">
                                            <h2 className={`font-bold text-base sm:text-lg truncate 
                                                ${item.user_notifications_is_read === 1 ? 'text-gray-700' : 'text-gray-900'}`}>
                                                {item.notification?.notifications_title || "Thông báo hệ thống"}
                                            </h2>
                                            <div className="ml-2 flex-shrink-0 hidden sm:block">{getStatusTag(item)}</div> 
                                        </div>
                                        
                                        <p 
                                            className={`text-sm text-gray-500 mt-1 transition-all duration-300 overflow-hidden 
                                                ${isExpanded ? 'line-clamp-none max-h-none' : 'line-clamp-2 max-h-12'}`}
                                            dangerouslySetInnerHTML={{ __html: item.notification?.notifications_content }} 
                                        />
                                        
                                        <div className="flex flex-col sm:flex-row sm:items-center text-xs text-gray-400 mt-2 space-y-1 sm:space-y-0">
                                            <div className="flex items-center">
                                                <Clock size={12} className="mr-1" />
                                                <span>{new Date(item.created_at).toLocaleTimeString()} - {new Date(item.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <span className={`sm:ml-4 px-2 py-0.5 rounded-full text-[10px] font-medium border ${typeVisuals.color} border-current w-fit`}>
                                                {getNotificationType(item.notification?.notifications_type)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Action và Toggle */}
                                    <div className="flex-shrink-0 ml-3 flex flex-col justify-between items-end h-full min-h-12">
                                        {/* Action Đánh dấu đã đọc */}
                                        {item.user_notifications_is_read === 0 && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); markAsRead(item.user_notification_id); }}
                                                className="p-2 rounded-full text-indigo-600 hover:text-white hover:bg-indigo-600 transition duration-200 shadow-sm mb-2"
                                                title="Đánh dấu đã đọc"
                                            >
                                                <CheckCircle size={20} />
                                            </button>
                                        )}
                                        {/* Nút Toggle */}
                                        <button className="text-gray-500 hover:text-gray-700 transition duration-200 mt-auto">
                                            {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Phân trang */}
            {pagination.last_page > 1 && (
                <div className="flex justify-center items-center mt-8 space-x-3">
                    <button
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={pagination.current_page === 1}
                        className="px-4 py-2 text-sm border rounded-lg bg-white hover:bg-gray-100 disabled:opacity-50 transition-colors"
                    >
                        <ChevronLeft size={16} /> Trước
                    </button>
                    
                    <span className="text-sm font-medium text-gray-600">Trang {pagination.current_page} / {pagination.last_page}</span> 
                    
                    <button
                        onClick={() => setCurrentPage(prev => Math.min(pagination.last_page, prev + 1))}
                        disabled={pagination.current_page === pagination.last_page}
                        className="px-4 py-2 text-sm border rounded-lg bg-white hover:bg-gray-100 disabled:opacity-50 transition-colors"
                    >
                        Sau <ChevronRight size={16} />
                    </button>
                </div>
            )}
        </div>
    );
};

export default UserNotifications;