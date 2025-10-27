import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Toast from '@/components/ui/Toast';
import { 
    fetchEventDetail, 
    fetchEventSessions, 
    registerEventSessions, 
    cancelEventRegistration, 
    checkInEventSession,
    fetchUserEventRegistration
} from '@/api/events';

// Import các component layout
import LoadingState from '@/components/layouts/EventDetail/LoadingState';
import ErrorState from '@/components/layouts/EventDetail/ErrorState';
import EventImage from '@/components/layouts/EventDetail/EventImage';
import EventHeader from '@/components/layouts/EventDetail/EventHeader';
import EventInfo from '@/components/layouts/EventDetail/EventInfo';
import EventSessions from '@/components/layouts/EventDetail/EventSessions';
import EventDescription from '@/components/layouts/EventDetail/EventDescription';

/**
 * Format thời gian theo kiểu Việt Nam
 * @param {string} startTime - Thời gian bắt đầu
 * @param {string} endTime - Thời gian kết thúc
 * @returns {string} - Thời gian đã format
 */
function formatVietnameseDateTime(startTime, endTime) {
    try {
        const start = new Date(startTime);
        const end = new Date(endTime);
        
        // Format ngày theo kiểu Việt Nam
        const startDate = start.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        
        const endDate = end.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        
        // Format giờ theo kiểu Việt Nam
        const startTimeStr = start.toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
        
        const endTimeStr = end.toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
        
        // Nếu cùng ngày, chỉ hiển thị 1 ngày
        if (startDate === endDate) {
            return `${startDate} ${startTimeStr} - ${endTimeStr}`;
        } else {
            return `${startDate} ${startTimeStr} - ${endDate} ${endTimeStr}`;
        }
    } catch (error) {
        console.error('Lỗi format thời gian:', error);
        return 'Chưa xác định';
    }
}

function EventDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [event, setEvent] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [eventData, setEventData] = useState(null); // Thêm state để lưu eventData

    // Trạng thái chọn hoạt động
    const [selectedSessionIds, setSelectedSessionIds] = useState([]);

    // Danh sách các phiên đã đăng ký (để hiển thị trạng thái Check-in/Hủy)
    const [registeredSessionIds, setRegisteredSessionIds] = useState([]);

    // Toast state
    const [toast, setToast] = useState({ show: false, message: '', type: 'info' });

    // Helper functions
    const showToast = (message, type = 'info') => {
        setToast({ show: true, message, type });
    };

    const hideToast = () => {
        setToast({ show: false, message: '', type: 'info' });
    };

    // Tải thông tin chi tiết sự kiện và danh sách phiên từ API
    useEffect(() => {
        let mounted = true;

        const loadEventDetail = async () => {
            try {
                setLoading(true);
                setError(null);

                // Gọi song song API lấy thông tin sự kiện, danh sách phiên và thông tin đăng ký
                const [rawEventData, sessionsData, registrationData] = await Promise.all([
                    fetchEventDetail(id),
                    fetchEventSessions(id),
                    fetchUserEventRegistration(id).catch(() => null) // Không báo lỗi nếu chưa đăng ký
                ]);

                if (!mounted) return;

                // Lưu eventData vào state để sử dụng trong handleOpenRegister
                setEventData(rawEventData);

                // Chuyển đổi dữ liệu sự kiện từ API sang format hiển thị
                const formattedEventData = {
                    id: rawEventData.event_id ?? rawEventData.id ?? id,
                    title: rawEventData.event_title ?? rawEventData.title,
                    image: rawEventData.event_cover_image ?? rawEventData.image,
                    date: new Date(rawEventData.event_start_time).toLocaleDateString('vi-VN', {
                        weekday: 'long',
                        day: '2-digit',
                        month: '2-digit'
                    }),
                    time: `${new Date(rawEventData.event_start_time).toLocaleTimeString('vi-VN', { 
                        hour: '2-digit', 
                        minute: '2-digit', 
                        hour12: false 
                    })}-${new Date(rawEventData.event_end_time).toLocaleTimeString('vi-VN', { 
                        hour: '2-digit', 
                        minute: '2-digit', 
                        hour12: false 
                    })}`,
                    location: rawEventData.event_location,
                    // Lấy tên organizer với fallback theo thứ tự ưu tiên
                    organizer: rawEventData.organizer?.full_name ||
                              rawEventData.organizer?.name ||
                              rawEventData.organizer_name ||
                              'Đơn vị tổ chức',
                    // Lấy mô tả sự kiện với fallback
                    description: rawEventData.event_description ||
                               rawEventData.description ||
                               'Sự kiện do đơn vị tổ chức thực hiện.',
                };

                setEvent(formattedEventData);

                // Xử lý danh sách phiên sự kiện từ API
                
                let formattedSessionsData = [];
                
                if (Array.isArray(sessionsData) && sessionsData.length > 0) {
                    formattedSessionsData = sessionsData.map((session, index) => {
                        
                        return {
                            id: session.sess_id ?? session.id ?? session.session_id ?? `session-${index}`,
                            sess_id: session.sess_id ?? session.id ?? session.session_id ?? `session-${index}`,
                            title: session.title ?? 
                                   session.session_title ?? 
                                   session.sess_name ?? 
                                   `Hoạt động ${index + 1}`,
                            desc: session.description ?? 
                                  session.session_description ?? 
                                  session.sess_description ?? 
                                  'Mô tả hoạt động',
                            time: session.time ?? 
                                  (session.start_time && session.end_time ? 
                                   formatVietnameseDateTime(session.start_time, session.end_time) : 
                                   session.sess_start_time && session.sess_end_time ?
                                   formatVietnameseDateTime(session.sess_start_time, session.sess_end_time) :
                                   'Chưa xác định'),
                            location: session.location ?? 
                                     session.session_location ?? 
                                     session.sess_location ?? 
                                     session.venue ?? 
                                     'Chưa xác định',
                        };
                    });
                } else {
                    // Không có sessions từ API
                    formattedSessionsData = [];
                }

                // Xử lý thông tin đăng ký
                if (registrationData && registrationData.data) {
                    const registeredIds = registrationData.data.registered_session_ids || [];
                    setRegisteredSessionIds(registeredIds);
                } else {
                    setRegisteredSessionIds([]);
                }

                setSessions(formattedSessionsData);

            } catch (error) {
                console.error('Lỗi khi tải thông tin sự kiện:', error);
                if (mounted) {
                    setError('Không thể tải thông tin sự kiện. Vui lòng thử lại sau.');
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        loadEventDetail();

        return () => {
            mounted = false;
        };
    }, [id]);

    // Chuyển đổi trạng thái chọn/bỏ chọn một phiên
    const toggleSelect = (sessionId) => {
        setSelectedSessionIds((prev) => 
            prev.includes(sessionId) 
                ? prev.filter((id) => id !== sessionId) 
                : [...prev, sessionId]
        );
    };

    // Chuyển đến trang đăng ký
    const handleOpenRegister = () => {
        if (selectedSessionIds.length === 0) {
            alert('Vui lòng chọn ít nhất một hoạt động để đăng ký!');
            return;
        }
        
        // Lấy các hoạt động đã chọn
        const selectedSessions = sessions.filter(session => 
            selectedSessionIds.includes(session.id)
        );
        
        // Chuyển đến trang đăng ký với dữ liệu
        navigate(`/event/${id}/register`, {
            state: {
                event: event || eventData, // Fallback to eventData if event is null
                selectedSessions: selectedSessions
            }
        });
    };



    // Hủy đăng ký tham gia một phiên
    const handleCancelRegistration = async (sessionId) => {
        try {
            // Gọi API hủy đăng ký
            const response = await cancelEventRegistration(sessionId);

            if (response.success) {
                // Cập nhật state local
                setRegisteredSessionIds((prev) => prev.filter((id) => id !== sessionId));

                showToast('Hủy đăng ký thành công!', 'success');
            } else {
                throw new Error(response.message || 'Hủy đăng ký thất bại');
            }

        } catch (error) {
            console.error('Lỗi khi hủy đăng ký:', error);
            showToast(error.message || 'Có lỗi xảy ra khi hủy đăng ký. Vui lòng thử lại.', 'error');
        }
    };

    // Xử lý check-in cho một phiên
    const handleCheckIn = async (sessionId) => {
        try {
            // Gọi API check-in
            const response = await checkInEventSession(sessionId);

            if (response.success) {
                showToast(`Check-in thành công cho phiên!`, 'success');
            } else {
                throw new Error(response.message || 'Check-in thất bại');
            }

        } catch (error) {
            console.error('Lỗi khi check-in:', error);
            showToast(error.message || 'Có lỗi xảy ra khi check-in. Vui lòng thử lại.', 'error');
        }
    };

    // Hiển thị loading khi đang tải dữ liệu
    if (loading) {
        return <LoadingState />;
    }

    // Hiển thị lỗi khi không tìm thấy sự kiện hoặc có lỗi
    if (error || !event) {
        return <ErrorState error={error} />;
    }

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Layout 2 cột: ảnh bìa và thông tin sự kiện */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Cột trái: Ảnh bìa sự kiện */}
                    <div className="lg:col-span-1">
                        <EventImage event={event} />
                        <EventHeader event={event} />
                        </div>

                    {/* Cột phải: Thông tin chi tiết sự kiện */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Tiêu đề sự kiện */}
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-6">
                                {event.title}
                            </h2>
                        </div>

                        <EventInfo event={event} />
                        <EventSessions 
                            sessions={sessions}
                            registeredSessionIds={registeredSessionIds}
                            selectedSessionIds={selectedSessionIds}
                            onToggleSelect={toggleSelect}
                            onOpenRegister={handleOpenRegister}
                        />
                        <EventDescription event={event} />
                                </div>
                            </div>
                        </div>

            {/* Toast Notification */}
            <Toast
                message={toast.message}
                type={toast.type}
                isVisible={toast.show}
                onClose={hideToast}
                duration={5000}
            />

        </div>
    );
}

export default EventDetail;