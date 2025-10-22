import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Building, Users, ArrowLeft, X, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
    fetchEventDetail, 
    fetchEventSessions, 
    registerEventSessions, 
    cancelEventRegistration, 
    checkInEventSession 
} from '@/api/events';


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
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Đang tải thông tin sự kiện...</p>
                </div>
            </div>
        );
    }

    // Hiển thị lỗi khi không tìm thấy sự kiện hoặc có lỗi
    if (error || !event) {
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

    return (
        <div className="min-h-screen bg-neutral-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Layout 2 cột: ảnh bìa và thông tin sự kiện */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* Cột trái: Ảnh bìa sự kiện */}
                    <div className="lg:col-span-1">
                        <div className="relative rounded-2xl overflow-hidden">
                            {/* Ảnh bìa sự kiện */}
                            <img
                                src={event.image}
                                alt={event.title}
                                className="w-full h-auto object-contain"
                            />
                        </div>

                        {/* Thông tin đơn vị tổ chức */}
                        <div className="flex items-center mt-4">
                            <div className="w-8 h-8 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center mr-3">
                                <Building className="w-4 h-4 text-black" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-700">Tổ chức bởi</p>
                                <p className="text-sm font-semibold text-gray-900">{event.organizer}</p>
                            </div>
                        </div>
                    </div>

                    {/* Cột phải: Thông tin chi tiết sự kiện */}
                    <div className="lg:col-span-1 space-y-6">

                        {/* Tiêu đề sự kiện */}
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-6">
                                {event.title}
                            </h2>
                        </div>

                        {/* Thông tin thời gian và địa điểm */}
                        <div className="space-y-4">
                            {/* Thông tin thời gian */}
                            <div className="flex items-center text-gray-600">
                                <span className="w-8 h-8 mr-3 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
                                    <Calendar className="w-4 h-4 text-black" />
                                </span>
                                <div className="leading-tight">
                                    <div className="font-medium">{event.date}</div>
                                    <div className="text-sm">{event.time}</div>
                                </div>
                            </div>

                            {/* Thông tin địa điểm */}
                            <div className="flex items-center text-gray-600">
                                <span className="w-8 h-8 mr-3 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
                                    <MapPin className="w-4 h-4 text-black" />
                                </span>
                                <div className="text-sm leading-relaxed">
                                    {event.location}
                                </div>
                            </div>
                        </div>

                        {/* Danh sách các hoạt động trong sự kiện */}
                        <div>
                            <div className="mb-4">
                                <h3 className="text-lg font-bold text-gray-800">Các hoạt động trong sự kiện</h3>
                            </div>

                            <div className="space-y-3">
                                {sessions.map((session) => {
                                    const isRegistered = registeredSessionIds.includes(session.id);
                                    return (
                                        <div key={session.id} className="rounded-xl p-4 border border-gray-200 bg-gray-50">
                                            <div className="flex justify-between items-start">
                                                <div className="flex-1">
                                                    <h4 className="font-bold text-gray-800 mb-1">{session.title}</h4>
                                                    <p className="text-gray-600 text-xs leading-relaxed">{session.desc}</p>
                                                </div>
                                                <div className="ml-3 font-bold text-gray-800 text-sm">{session.time}</div>
                                            </div>
                                            <div className="mt-3 flex justify-end">
                                                <span className={`text-xs ${isRegistered ? 'text-green-600' : 'text-gray-500'}`}>
                                                    {isRegistered ? 'Đã đăng ký' : 'Chưa đăng ký'}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Nút đăng ký tham gia */}
                            <div className="mt-6">
                                <Button 
                                    onClick={handleOpenRegister} 
                                    className="w-full bg-red-600 hover:bg-red-700 text-white py-6 text-base"
                                >
                                    Đăng ký tham gia
                                </Button>
                            </div>
                        </div>

                        {/* Mô tả chi tiết về sự kiện */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-gray-800">
                                    Về sự kiện
                                </h3>
                            </div>
                            
                            <div className="text-sm text-gray-600">
                                <p className="font-bold text-gray-800 mb-3">{event.title}</p>
                                <div className="leading-relaxed space-y-3">
                                    {event.description && event.description !== 'Sự kiện do đơn vị tổ chức thực hiện.' ? (
                                        <div className="prose prose-sm max-w-none">
                                            {event.description.split('\n').map((paragraph, index) => (
                                                paragraph.trim() && (
                                                    <p key={index} className="mb-3 last:mb-0">
                                                        {paragraph.trim()}
                                                    </p>
                                                )
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 italic">
                                            Sự kiện do đơn vị tổ chức thực hiện.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal đăng ký tham gia các phiên sự kiện */}
            {openRegister && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Overlay đen mờ */}
                    <div className="absolute inset-0 bg-black/40" onClick={() => setOpenRegister(false)} />
                    
                    {/* Modal content */}
                    <div className="relative bg-white w-full max-w-sm rounded-xl shadow-xl p-4">
                        {/* Header modal */}
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-base font-bold text-gray-800">Chọn phiên để đăng ký</h4>
                            <button 
                                onClick={() => setOpenRegister(false)} 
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
                                onClick={() => setOpenRegister(false)} 
                                variant="outline" 
                                className="border-gray-300 text-sm px-4 py-2"
                            >
                                Hủy
                            </Button>
                            <Button 
                                onClick={handleSubmitRegister} 
                                disabled={submitting} 
                                className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2"
                            >
                                {submitting ? 'Đang gửi...' : 'Xác nhận đăng ký'}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EventDetail;