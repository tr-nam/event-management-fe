import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAllEvents } from "@/api/events";
import { Button } from "@/components/ui/button";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import ImageWithFallback from "@/components/ui/ImageWithFallback";

export default function AllEvents() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const INITIAL_LOAD = 6;
    const LOAD_MORE_COUNT = 3;

    // Hàm xác định trạng thái sự kiện
    const getEventStatus = (event) => {
        const now = new Date();
        const startTime = event.event_start_time ? new Date(event.event_start_time) : null;
        const endTime = event.event_end_time ? new Date(event.event_end_time) : null;

        if (!startTime || !endTime) return 'unknown';

        if (now >= startTime && now <= endTime) {
            return 'ongoing'; // Đang diễn ra
        } else if (now < startTime) {
            return 'upcoming'; // Sắp tới
        } else {
            return 'ended'; // Đã kết thúc
        }
    };

    // Hàm sắp xếp theo ưu tiên: Đang diễn ra → Sắp tới → Đã kết thúc
    const sortEventsByPriority = (events) => {
        const priority = { 'ongoing': 1, 'upcoming': 2, 'ended': 3, 'unknown': 4 };
        return [...events].sort((a, b) => {
            const statusA = getEventStatus(a);
            const statusB = getEventStatus(b);
            if (priority[statusA] !== priority[statusB]) {
                return priority[statusA] - priority[statusB];
            }
            // Nếu cùng trạng thái, sắp xếp theo thời gian bắt đầu
            const timeA = a.event_start_time ? new Date(a.event_start_time) : new Date(0);
            const timeB = b.event_start_time ? new Date(b.event_start_time) : new Date(0);
            return timeA - timeB;
        });
    };

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        try {
            setLoading(true);
            setError(null);
            
            // Lấy tất cả sự kiện - gọi nhiều lần để đảm bảo lấy hết (bao gồm cả đã kết thúc)
            let allEvents = [];
            let currentPage = 1;
            let hasMorePages = true;
            const maxPages = 10; // Giới hạn tối đa 10 trang để tránh vòng lặp vô hạn
            
            while (hasMorePages && currentPage <= maxPages) {
                const { items: fetched, pagination } = await fetchAllEvents({
                    page: currentPage,
                    per_page: 50,
                    order_by: 'event_start_time',
                    order_dir: 'asc',
                    include_ended: 'true'
                });

                if (Array.isArray(fetched) && fetched.length > 0) {
                    allEvents = [...allEvents, ...fetched];
                    hasMorePages = currentPage < (pagination.last_page || 1);
                    currentPage++;
                } else {
                    hasMorePages = false;
                }
            }

            if (allEvents.length > 0) {
                // Sắp xếp theo ưu tiên: Đang diễn ra → Sắp tới → Đã kết thúc
                const sorted = sortEventsByPriority(allEvents);
                const limited = sorted.slice(0, INITIAL_LOAD);
                setItems(limited);
                setHasMore(sorted.length > INITIAL_LOAD);
                setOffset(INITIAL_LOAD);
            } else {
                setItems([]);
                setHasMore(false);
            }
        } catch (err) {
            console.error('Lỗi khi tải sự kiện:', err);
            setError('Không thể tải dữ liệu. Vui lòng thử lại.');
            setItems([]);
            setHasMore(false);
        } finally {
            setLoading(false);
        }
    };

    const loadMore = async () => {
        if (loadingMore) return;

        try {
            setLoadingMore(true);
            setError(null);
            
            // Lấy tất cả sự kiện - gọi nhiều lần để đảm bảo lấy hết (bao gồm cả đã kết thúc)
            let allEvents = [];
            let currentPage = 1;
            let hasMorePages = true;
            const maxPages = 10; // Giới hạn tối đa 10 trang
            
            while (hasMorePages && currentPage <= maxPages) {
                const { items: fetched, pagination } = await fetchAllEvents({
                    page: currentPage,
                    per_page: 50,
                    order_by: 'event_start_time',
                    order_dir: 'asc',
                    include_ended: 'true' // Yêu cầu bao gồm cả sự kiện đã kết thúc
                });

                if (Array.isArray(fetched) && fetched.length > 0) {
                    allEvents = [...allEvents, ...fetched];
                    hasMorePages = currentPage < (pagination.last_page || 1);
                    currentPage++;
                } else {
                    hasMorePages = false;
                }
            }

            if (allEvents.length > 0) {
                // Không lọc bất kỳ sự kiện nào, lấy tất cả (bao gồm đã kết thúc)
                // Sắp xếp theo ưu tiên: Đang diễn ra → Sắp tới → Đã kết thúc
                const sorted = sortEventsByPriority(allEvents);
                const nextItems = sorted.slice(offset, offset + LOAD_MORE_COUNT);
                
                if (nextItems.length > 0) {
                    setItems((prev) => {
                        const prevIds = new Set(prev.map((e) => e.event_id || e.id));
                        const newItems = nextItems.filter((e) => !prevIds.has(e.event_id || e.id));
                        return [...prev, ...newItems];
                    });
                    setOffset(prev => prev + nextItems.length);
                    setHasMore(offset + nextItems.length < sorted.length);
                } else {
                    setHasMore(false);
                }
            } else {
                setHasMore(false);
            }
        } catch (err) {
            console.error('Lỗi khi tải thêm sự kiện:', err);
            setError('Không thể tải thêm dữ liệu. Vui lòng thử lại.');
        } finally {
            setLoadingMore(false);
        }
    };

    const formatDateTime = (dateTimeStr) => {
        const date = new Date(dateTimeStr);
        const timeStr = date.toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
        const dateStr = date.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        return { time: timeStr, date: dateStr };
    };

    const truncate = (text, max) => (typeof text === "string" && text.length > max ? text.slice(0, max).trimEnd() + "…" : text);

    // Hàm render status label
    const renderStatusLabel = (event) => {
        const status = getEventStatus(event);
        const statusConfig = {
            'ongoing': { text: 'Đang diễn ra', className: 'bg-green-100 text-green-700' },
            'upcoming': { text: 'Sắp tới', className: 'bg-blue-100 text-blue-700' },
            'ended': { text: 'Đã kết thúc', className: 'bg-gray-100 text-gray-700' },
            'unknown': { text: '', className: '' }
        };

        const config = statusConfig[status] || statusConfig['unknown'];
        if (!config.text) return null;

        return (
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${config.className}`}>
                {config.text}
            </span>
        );
    };

    if (loading && items.length === 0) {
        return (
            <section className="w-full">
                <div className="flex items-center justify-start mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Tất cả sự kiện</h2>
                </div>
                <div className="flex justify-center items-center py-12">
                    <LoadingSpinner size="md" text="Đang tải sự kiện..." />
                </div>
            </section>
        );
    }

    if (error && items.length === 0) {
        return (
            <section className="w-full">
                <div className="flex items-center justify-start mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Tất cả sự kiện</h2>
                </div>
                <div className="flex justify-center items-center py-12">
                    <div className="flex flex-col items-center space-y-4 text-center">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                        </div>
                        <p className="text-red-600 font-medium">{error}</p>
                        <Button onClick={loadEvents} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white">
                            Thử lại
                        </Button>
                    </div>
                </div>
            </section>
        );
    }

    if (!loading && items.length === 0) {
        return (
            <section className="w-full">
                <div className="flex items-center justify-start mb-6">
                    <h2 className="text-xl font-bold text-gray-800">Tất cả sự kiện</h2>
                </div>
                <div className="flex justify-center items-center py-12">
                    <div className="flex flex-col items-center space-y-4 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <p className="text-gray-500 font-medium">Chưa có sự kiện nào sắp diễn ra</p>
                        <p className="text-gray-400 text-sm">Hãy quay lại sau để xem các sự kiện mới</p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="w-full">
            <div className="flex items-center justify-start mb-6">
                <h2 className="text-xl font-bold text-gray-800">Tất cả sự kiện</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {items.map((event) => {
                    const { time, date } = formatDateTime(event.event_start_time);
                    return (
                        <Link
                            key={event.event_id}
                            to={`/event/${event.event_id}`}
                            className="group h-full"
                        >
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
                                <div className="relative aspect-[16/9] overflow-hidden">
                                    <ImageWithFallback
                                        src={event.event_cover_image}
                                        alt={event.event_title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                                </div>

                                <div className="p-3 space-y-2.5 flex-1 flex flex-col">
                                    <h3 className="font-semibold text-gray-800 line-clamp-2 leading-tight min-h-[40px]">
                                        {truncate(event.event_title, 60)}
                                    </h3>

                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>{time} - {date}</span>
                                    </div>

                                    <div className="flex items-start gap-2 text-sm text-gray-600 min-h-[36px]">
                                        <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        <span className="line-clamp-2 break-words">{event.event_location}</span>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-gray-500 min-h-[18px]">
                                        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                        <span className="line-clamp-1">{truncate(event.organizer_name, 40)}</span>
                                    </div>

                                    <div className="mt-auto flex items-center justify-between pt-2 border-top border-gray-100">
                                        <div className="flex items-center gap-1 text-xs text-gray-500">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 0 1 4 0zM7 10a2 2 0 11-4 0 2 2 0 0 1 4 0z" />
                                            </svg>
                                            <span>Tối đa {event.event_max_participants} người</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {renderStatusLabel(event)}
                                            {event.event_code && (
                                                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                                                    {event.event_code}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>

            {hasMore && (
                <div className="flex justify-center mt-8">
                    <Button
                        onClick={loadMore}
                        disabled={loadingMore}
                        className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loadingMore ? (
                            <div className="flex items-center space-x-2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                <span>Đang tải...</span>
                            </div>
                        ) : (
                            'Xem thêm sự kiện'
                        )}
                    </Button>
                </div>
            )}

            {error && items.length > 0 && (
                <div className="flex justify-center mt-4">
                    <div className="flex items-center space-x-2 text-red-600 text-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        <span>{error}</span>
                        <Button
                            onClick={loadMore}
                            className="px-3 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-700"
                        >
                            Thử lại
                        </Button>
                    </div>
                </div>
            )}
        </section>
    );
}
