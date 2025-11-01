import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Clock, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Toast from '@/components/ui/Toast';
import { fetchEventDetail, registerEventSessions } from '@/api/events';
import authService from '@/api/Auth/auth';

/**
 * Trang đăng ký sự kiện - hiển thị thông tin chi tiết các hoạt động đã chọn
 */
export default function EventRegistration() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    
    // Lấy dữ liệu từ state navigation
    const { event, selectedSessions } = location.state || {};
    
    const [eventData, setEventData] = useState(event);
    const [sessions, setSessions] = useState(selectedSessions || []);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    
    // Toast state
    const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
    const [error, setError] = useState(null);

    // Nếu không có dữ liệu từ state, fetch từ API
    useEffect(() => {
        if (!eventData && id) {
            fetchEventData();
        }
    }, [id, eventData]);

    // Fetch thông tin sự kiện từ API
    const fetchEventData = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchEventDetail(id);
            setEventData(data);
        } catch (err) {
            console.error('Lỗi khi lấy thông tin sự kiện:', err);
            setError('Không thể tải thông tin sự kiện');
        } finally {
            setLoading(false);
        }
    };

    // Xử lý đăng ký sự kiện theo phiên
    const handleSubmitRegistration = async () => {
        if (!sessions || sessions.length === 0) {
            showToast('Vui lòng chọn ít nhất một hoạt động!', 'warning');
            return;
        }

        // Yêu cầu đăng nhập trước khi đăng ký
        const token = authService.getToken?.() || localStorage.getItem('authToken');
        if (!token) {
            showToast('Vui lòng đăng nhập để tiếp tục đăng ký.', 'warning');
            // Lưu lại trạng thái để quay lại sau khi đăng nhập
            navigate('/login', {
                state: {
                    redirectTo: `/event/${id}/register`,
                    redirectState: { event: eventData, selectedSessions: sessions },
                },
                replace: true,
            });
            return;
        }

        setSubmitting(true);
        try {
            // Lấy danh sách session IDs
            const sessionIds = sessions.map(session => session.sess_id || session.id);
            
            const result = await registerEventSessions(sessionIds, eventData.event_id || eventData.id);
            
            // Hiển thị thông báo thành công và chuyển về trang chi tiết
            showToast('Đăng ký thành công!', 'success');
            setTimeout(() => {
                navigate(`/event/${eventData.id}`);
            }, 2000);
            
        } catch (error) {
            console.error('Lỗi khi đăng ký:', error);
            
            // Xử lý lỗi 409 - đã đăng ký rồi
            if (error.response?.status === 409) {
                const errorData = error.response.data;
                if (errorData?.data?.already_registered) {
                    showToast('Bạn đã đăng ký tất cả các hoạt động này rồi! Vui lòng chọn hoạt động khác.', 'warning');
                } else {
                    showToast(errorData?.message || 'Bạn đã đăng ký các hoạt động này rồi!', 'warning');
                }
            } else if (error.response?.status === 422) {
                showToast('Dữ liệu không hợp lệ. Vui lòng kiểm tra lại!', 'error');
            } else if (error.response?.status === 500) {
                showToast('Lỗi máy chủ. Vui lòng thử lại sau!', 'error');
            } else if (error.response?.status === 401) {
                showToast('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 'warning');
                navigate('/login', {
                    state: {
                        redirectTo: `/event/${id}/register`,
                        redirectState: { event: eventData, selectedSessions: sessions },
                    },
                    replace: true,
                });
            } else {
                showToast('Có lỗi xảy ra khi đăng ký. Vui lòng thử lại!', 'error');
            }
        } finally {
            setSubmitting(false);
        }
    };

    // Helper functions
    const showToast = (message, type = 'info') => {
        setToast({ show: true, message, type });
    };

    const hideToast = () => {
        setToast({ show: false, message: '', type: 'info' });
    };


    // Quay lại trang trước
    const handleGoBack = () => {
        navigate(-1);
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Đang tải thông tin...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-600 mb-4">{error}</p>
                    <Button onClick={handleGoBack} variant="outline">
                        Quay lại
                    </Button>
                </div>
            </div>
        );
    }

    // Không có dữ liệu
    if (!eventData || !sessions || sessions.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Chưa chọn hoạt động</h2>
                    <p className="text-gray-600 mb-4">Vui lòng chọn hoạt động trước khi đăng ký!</p>
                    <p className="text-sm text-gray-500 mb-4">Đang chuyển về trang chi tiết sự kiện...</p>
                    <Button 
                        onClick={() => navigate(`/event/${id}`)} 
                        className="bg-blue-600 text-white hover:bg-blue-700"
                    >
                        Quay về trang chi tiết
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-4xl mx-auto px-4 py-4">
                    <div className="flex items-center gap-4">
                        <Button 
                            onClick={handleGoBack}
                            variant="outline" 
                            size="sm"
                            className="flex items-center gap-2"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Quay lại
                        </Button>
                        <h1 className="text-xl font-bold text-gray-900">Xác nhận đăng ký</h1>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Tiêu đề sự kiện */}
                <div className="mb-8">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-2xl font-bold text-gray-900 uppercase text-center">
                            {eventData.title}
                        </h2>
                    </div>
                </div>

                {/* Form đăng ký với thông tin sessions */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-6">
                        Hoạt động đã chọn ({sessions.length})
                    </h3>
                    
                    {/* Danh sách hoạt động */}
                    <div className="space-y-4 mb-8">
                        {sessions.map((session, index) => (
                            <div key={session.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                <div className="flex items-start gap-3">
                                    <div className="w-3 h-3 rounded-full bg-green-500 mt-1 flex-shrink-0"></div>
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-gray-900 text-base mb-3">
                                            {session.title}
                                        </h4>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <Clock className="w-4 h-4" />
                                                <span className="font-medium">{session.time}</span>
                                            </div>
                                            {session.location && session.location !== 'Chưa xác định' && (
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <MapPin className="w-4 h-4" />
                                                    <span className="font-medium">{session.location}</span>
                                                </div>
                                            )}
                                            {session.desc && session.desc !== 'Mô tả hoạt động' && (
                                                <div className="mt-3 pt-3 border-t border-gray-200">
                                                    <p className="text-sm text-gray-700 leading-relaxed">
                                                        {session.desc}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Tóm tắt và nút đăng ký */}
                    <div className="border-t border-gray-200 pt-6">
                        <div className="flex justify-between items-center mb-6">
                            <span className="text-gray-600 font-medium">Tổng số hoạt động:</span>
                            <span className="font-semibold text-gray-900 text-lg">{sessions.length}</span>
                        </div>

                        <Button 
                            onClick={handleSubmitRegistration}
                            disabled={submitting}
                            className="w-full bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-medium"
                        >
                            {submitting ? 'Đang xử lý...' : 'Xác nhận đăng ký'}
                        </Button>
                        
                        <p className="text-sm text-gray-500 text-center mt-4">
                            Bằng cách đăng ký, bạn đồng ý tham gia các hoạt động đã chọn
                        </p>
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
