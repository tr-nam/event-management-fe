import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
    fetchEventDetail, 
    fetchEventSessions, 
    registerEventSessions, 
    cancelEventRegistration, 
    checkInEventSession 
} from '@/api/events';

// Import các component layout
import LoadingState from '@/components/layouts/EventDetail/LoadingState';
import ErrorState from '@/components/layouts/EventDetail/ErrorState';
import EventImage from '@/components/layouts/EventDetail/EventImage';
import EventHeader from '@/components/layouts/EventDetail/EventHeader';
import EventInfo from '@/components/layouts/EventDetail/EventInfo';
import EventSessions from '@/components/layouts/EventDetail/EventSessions';
import EventDescription from '@/components/layouts/EventDetail/EventDescription';
import RegistrationModal from '@/components/layouts/EventDetail/RegistrationModal';


function EventDetail() {
    const { id } = useParams();
    const [event, setEvent] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Trạng thái modal đăng ký phiên sự kiện
    const [openRegister, setOpenRegister] = useState(false);
    const [selectedSessionIds, setSelectedSessionIds] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    // Danh sách các phiên đã đăng ký (để hiển thị trạng thái Check-in/Hủy)
    const [registeredSessionIds, setRegisteredSessionIds] = useState([]);

    // Tải thông tin chi tiết sự kiện và danh sách phiên từ API
    useEffect(() => {
        let mounted = true;

        const loadEventDetail = async () => {
            try {
                setLoading(true);
                setError(null);

                // Gọi song song API lấy thông tin sự kiện và danh sách phiên
                const [eventData, sessionsData] = await Promise.all([
                    fetchEventDetail(id),
                    fetchEventSessions(id)
                ]);

                if (!mounted) return;

                // Chuyển đổi dữ liệu sự kiện từ API sang format hiển thị
                const formattedEventData = {
                    id: eventData.event_id ?? eventData.id ?? id,
                    title: eventData.event_title ?? eventData.title,
                    image: eventData.event_cover_image ?? eventData.image,
                    date: new Date(eventData.event_start_time).toLocaleDateString('vi-VN', {
                        weekday: 'long',
                        day: '2-digit',
                        month: '2-digit'
                    }),
                    time: `${new Date(eventData.event_start_time).toLocaleTimeString('vi-VN', { 
                        hour: '2-digit', 
                        minute: '2-digit', 
                        hour12: false 
                    })}-${new Date(eventData.event_end_time).toLocaleTimeString('vi-VN', { 
                        hour: '2-digit', 
                        minute: '2-digit', 
                        hour12: false 
                    })}`,
                    location: eventData.event_location,
                    // Lấy tên organizer với fallback theo thứ tự ưu tiên
                    organizer: eventData.organizer?.full_name ||
                              eventData.organizer?.name ||
                              eventData.organizer_name ||
                              'Đơn vị tổ chức',
                    // Lấy mô tả sự kiện với fallback
                    description: eventData.event_description ||
                               eventData.description ||
                               'Sự kiện do đơn vị tổ chức thực hiện.',
                };

                setEvent(formattedEventData);

                // Xử lý danh sách phiên sự kiện từ API
                const formattedSessionsData = Array.isArray(sessionsData)
                    ? sessionsData.map((session, index) => ({
                        id: session.id ?? `session-${index}`,
                        title: session.title ?? session.session_title,
                        desc: session.description ?? session.session_description,
                        time: session.time ?? `${session.start_time} - ${session.end_time}`,
                    }))
                    : [];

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

    // Mở modal đăng ký và reset danh sách đã chọn
    const handleOpenRegister = () => {
        setSelectedSessionIds([]);
        setOpenRegister(true);
    };


    // Xử lý đăng ký tham gia sự kiện
    const handleSubmitRegister = async () => {
        if (!event?.id) return;

        try {
            setSubmitting(true);

            // Gọi API đăng ký tham gia sự kiện
            const response = await registerEventSessions(event.id);

            if (response.message && response.message.includes('thành công')) {
                // Cập nhật state local - đánh dấu tất cả phiên là đã đăng ký
                setRegisteredSessionIds(sessions.map(session => session.id));

            setOpenRegister(false);
            setSelectedSessionIds([]);

                // TODO: Thay thế alert bằng toast notification
                alert('Đăng ký thành công! Chờ duyệt từ ban tổ chức.');
            } else {
                throw new Error(response.message || 'Đăng ký thất bại');
            }

        } catch (error) {
            console.error('Lỗi khi đăng ký:', error);
            // TODO: Hiển thị thông báo lỗi cho người dùng
            alert(error.message || 'Có lỗi xảy ra khi đăng ký. Vui lòng thử lại.');
        } finally {
            setSubmitting(false);
        }
    };

    // Hủy đăng ký tham gia một phiên
    const handleCancelRegistration = async (sessionId) => {
        try {
            // Gọi API hủy đăng ký
            const response = await cancelEventRegistration(sessionId);

            if (response.success) {
                // Cập nhật state local
                setRegisteredSessionIds((prev) => prev.filter((id) => id !== sessionId));

                // TODO: Hiển thị thông báo thành công
                alert('Hủy đăng ký thành công!');
            } else {
                throw new Error(response.message || 'Hủy đăng ký thất bại');
            }

        } catch (error) {
            console.error('Lỗi khi hủy đăng ký:', error);
            alert(error.message || 'Có lỗi xảy ra khi hủy đăng ký. Vui lòng thử lại.');
        }
    };

    // Xử lý check-in cho một phiên
    const handleCheckIn = async (sessionId) => {
        try {
            // Gọi API check-in
            const response = await checkInEventSession(sessionId);

            if (response.success) {
                // TODO: Hiển thị thông báo thành công
                alert(`Check-in thành công cho phiên: ${sessionId}`);
            } else {
                throw new Error(response.message || 'Check-in thất bại');
            }

        } catch (error) {
            console.error('Lỗi khi check-in:', error);
            alert(error.message || 'Có lỗi xảy ra khi check-in. Vui lòng thử lại.');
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
                            onOpenRegister={handleOpenRegister}
                        />
                        <EventDescription event={event} />
                    </div>
                </div>
            </div>

            {/* Modal đăng ký tham gia các phiên sự kiện */}
            <RegistrationModal
                isOpen={openRegister}
                onClose={() => setOpenRegister(false)}
                event={event}
                sessions={sessions}
                onSubmit={handleSubmitRegister}
                submitting={submitting}
            />
        </div>
    );
}

export default EventDetail;