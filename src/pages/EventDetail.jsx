import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Building, Users, ArrowLeft, X, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { fetchEventDetail } from '@/api/events';

// ===== MOCK_DATA (DELETE THIS BLOCK WHEN CONNECTING REAL BACKEND) START =====
const MOCK_EVENT_DETAIL = {
    event_id: 1,
    event_title: 'Healthcare Summit 2025',
    event_cover_image: './public/images/banner_tansinhvien_tdc_v1.png',
    event_start_time: '2025-10-24T08:30:00',
    event_end_time: '2025-10-24T16:00:00',
    event_location: 'JW Marriott Hotel and Suites Saigon, Corner Hai Ba Trung Street & Le Duan Boulevard, Sai Gon Ward, HCMC',
    organizer_name: 'CÔNG TY TNHH VIETCETERA',
    description: 'Sự kiện quy tụ các chuyên gia y tế và công nghệ để thảo luận định hướng tương lai chăm sóc sức khỏe tại Việt Nam.'
};

const MOCK_SESSIONS = [
    { id: 's1', title: 'Phiên 1: Khai mạc & Keynote', desc: 'Diễn giả chính chia sẻ định hướng', time: '08:30 - 10:00' },
    { id: 's2', title: 'Phiên 2: Panel Discussion', desc: 'Sự kiện quy tụ các chuyên gia y tế và công nghệ để thảo luận định hướng tương lai chăm sóc sức khỏe tại Việt Nam. ', time: '10:30 - 12:00' },
];
// ===== MOCK_DATA (DELETE THIS BLOCK WHEN CONNECTING REAL BACKEND) END =====

function EventDetail() {
    const { id } = useParams();
    const [event, setEvent] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Đăng ký: modal chọn phiên (đa lựa chọn + chọn tất cả)
    const [openRegister, setOpenRegister] = useState(false);
    const [selectedSessionIds, setSelectedSessionIds] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    // Các phiên đã đăng ký (hiển thị Check-in / Hủy ở ngoài)
    const [registeredSessionIds, setRegisteredSessionIds] = useState([]);

    // Load từ API theo schema events (có fallback mock)
    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                setLoading(true);
                let data;
                try {
                    data = await fetchEventDetail(id);
                } catch (e) {
                    // Fallback mock nếu API lỗi
                    data = MOCK_EVENT_DETAIL;
                }
                if (!mounted) return;
                // Map các field theo schema
                const mapped = {
                    id: data.event_id ?? data.id ?? id,
                    title: data.event_title ?? data.title,
                    image: data.event_cover_image ?? data.image,
                    date: new Date(data.event_start_time).toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' }),
                    time: `${new Date(data.event_start_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })}-${new Date(data.event_end_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })}`,
                    location: data.event_location,
                    organizer: data.organizer_name || 'Đơn vị tổ chức',
                    description: data.description,
                };
                setEvent(mapped);
                // Sessions: dùng từ API nếu có, không thì mock
                const apiSessions = Array.isArray(data.sessions) ? data.sessions.map((s, idx) => ({
                    id: s.id ?? `sess-${idx}`,
                    title: s.title ?? s.session_title,
                    desc: s.description ?? s.session_description,
                    time: s.time ?? `${s.start_time} - ${s.end_time}`,
                })) : [];
                setSessions(apiSessions.length > 0 ? apiSessions : MOCK_SESSIONS);
            } catch (e) {
                console.error(e);
                setError('Không tải được dữ liệu sự kiện');
                // Fallback cuối cùng: mock
                const d = MOCK_EVENT_DETAIL;
                const mapped = {
                    id: d.event_id,
                    title: d.event_title,
                    image: d.event_cover_image,
                    date: new Date(d.event_start_time).toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' }),
                    time: `${new Date(d.event_start_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })}-${new Date(d.event_end_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false })}`,
                    location: d.event_location,
                    organizer: d.organizer_name,
                    description: d.description,
                };
                setEvent(mapped);
                setSessions(MOCK_SESSIONS);
            } finally {
                if (mounted) setLoading(false);
            }
        })();
        return () => { mounted = false };
    }, [id]);

    const handleOpenRegister = () => {
        setSelectedSessionIds([]);
        setOpenRegister(true);
    };

    const toggleSelect = (sid) => {
        setSelectedSessionIds((prev) => prev.includes(sid) ? prev.filter((x) => x !== sid) : [...prev, sid]);
    };
    const allSelected = selectedSessionIds.length === sessions.length && sessions.length > 0;
    const toggleSelectAll = () => {
        if (allSelected) setSelectedSessionIds([]);
        else setSelectedSessionIds(sessions.map((s) => s.id));
    };

    const handleSubmitRegister = async () => {
        if (selectedSessionIds.length === 0) return;
        try {
            setSubmitting(true);
            // TODO: call API register here. Tạm thời chỉ demo.
            setRegisteredSessionIds((prev) => Array.from(new Set([...prev, ...selectedSessionIds])));
            setOpenRegister(false);
            setSelectedSessionIds([]);
            alert('Đăng ký thành công!');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancelRegistration = (sid) => {
        // TODO: call cancel API
        setRegisteredSessionIds((prev) => prev.filter((x) => x !== sid));
    };

    const handleCheckIn = (sid) => {
        // TODO: call checkin API
        alert(`Check-in phiên: ${sid}`);
    };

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

    if (!event) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-800 mb-4">Không tìm thấy sự kiện</h1>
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
                {/* Layout 2 cột 50/50 trên desktop */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* Banner ảnh (1/2) */}
                    <div className="lg:col-span-1">
                        <div className="relative rounded-2xl overflow-hidden">
                            {/* Ảnh banner chính - tự điều chỉnh chiều cao */}
                            <img
                                src={event.image}
                                alt={event.title}
                                className="w-full h-auto object-contain"
                            />
                        </div>

                        {/* Footer - Tổ chức bởi */}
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

                    {/* Nội dung sự kiện (1/2) */}
                    <div className="lg:col-span-1 space-y-6">

                        {/* Tiêu đề sự kiện */}
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-6">
                                {event.title}
                            </h2>
                        </div>

                        {/* Thông tin chi tiết */}
                        <div className="space-y-4">
                            <div className="flex items-center text-gray-600">
                                <span className="w-8 h-8 mr-3 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
                                    <Calendar className="w-4 h-4 text-black" />
                                </span>
                                <div className="leading-tight">
                                    <div className="font-medium">{event.date}</div>
                                    <div className="text-sm">{event.time}</div>
                                </div>
                            </div>

                            <div className="flex items-center text-gray-600">
                                <span className="w-8 h-8 mr-3 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
                                    <MapPin className="w-4 h-4 text-black" />
                                </span>
                                <div className="text-sm leading-relaxed">
                                    {event.location}
                                </div>
                            </div>
                        </div>

                        {/* Phần các phiên sự kiện (KHÔNG có checkbox bên ngoài) */}
                        <div>
                            <div className="mb-4">
                                <h3 className="text-lg font-bold text-gray-800">Các phiên sự kiện</h3>
                            </div>

                            <div className="space-y-3">
                                {sessions.map((s) => {
                                    const isRegistered = registeredSessionIds.includes(s.id);
                                    return (
                                        <div key={s.id} className="rounded-xl p-4 border border-gray-200 bg-gray-50">
                                            <div className="flex justify-between items-start">
                                                <div className="flex-1">
                                                    <h4 className="font-bold text-gray-800 mb-1">{s.title}</h4>
                                                    <p className="text-gray-600 text-xs leading-relaxed">{s.desc}</p>
                                                </div>
                                                <div className="ml-3 font-bold text-gray-800 text-sm">{s.time}</div>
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

                            {/* Nút đăng ký */}
                            <div className="mt-6">
                                <Button onClick={handleOpenRegister} className="w-full bg-red-600 hover:bg-red-700 text-white py-6 text-base">
                                    Đăng ký tham gia
                                </Button>
                            </div>
                        </div>

                        {/* Về sự kiện */}
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-gray-800">
                                    Về sự kiện
                                </h3>
                            </div>
                            
                            <div className="text-sm text-gray-600">
                                <p className="font-bold text-gray-800 mb-2">{event.title}</p>
                                <p className="leading-relaxed">
                                    {event.description || 'Sự kiện do đơn vị tổ chức thực hiện.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal chọn phiên đăng ký (đa lựa chọn) */}
            {openRegister && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setOpenRegister(false)} />
                    <div className="relative bg-white w-full max-w-sm rounded-xl shadow-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-base font-bold text-gray-800">Chọn phiên để đăng ký</h4>
                            <button onClick={() => setOpenRegister(false)} className="p-1 rounded-full hover:bg-gray-100">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        
                        {/* Chọn tất cả */}
                        <label className="flex items-center gap-2 p-2 mb-3 rounded-lg border border-gray-200 hover:border-blue-400 cursor-pointer">
                            <input type="checkbox" checked={selectedSessionIds.length === sessions.length && sessions.length > 0} onChange={() => {
                                if (selectedSessionIds.length === sessions.length && sessions.length > 0) setSelectedSessionIds([]);
                                else setSelectedSessionIds(sessions.map((s) => s.id));
                            }} />
                            <div className="text-sm font-semibold text-gray-800">Chọn tất cả các phiên</div>
                            {selectedSessionIds.length > 0 && (
                                <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                                    {selectedSessionIds.length}/{sessions.length}
                                </span>
                            )}
                        </label>

                        <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-1">
                            {sessions.map((s) => (
                                <label key={s.id} className={`flex items-start gap-2 p-2 rounded-lg border cursor-pointer transition-colors ${selectedSessionIds.includes(s.id) ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-400'}`}>
                                    <input
                                        type="checkbox"
                                        className="mt-1"
                                        checked={selectedSessionIds.includes(s.id)}
                                        onChange={() => toggleSelect(s.id)}
                                    />
                                    <div className="flex-1">
                                        <div className="text-sm font-semibold text-gray-800">{s.title}</div>
                                        <div className="text-xs text-gray-500">{s.desc}</div>
                                    </div>
                                    <div className="text-xs font-bold text-gray-800">{s.time}</div>
                                </label>
                            ))}
                        </div>
                        <div className="mt-4 flex items-center justify-end gap-2">
                            <Button onClick={() => setOpenRegister(false)} variant="outline" className="border-gray-300 text-sm px-4 py-2">
                                Hủy
                            </Button>
                            <Button onClick={handleSubmitRegister} disabled={selectedSessionIds.length === 0 || submitting} className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2">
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