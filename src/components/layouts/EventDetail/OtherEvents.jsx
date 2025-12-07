import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchAllEvents } from "@/api/events";
import ImageWithFallback from "@/components/ui/ImageWithFallback";

export default function OtherEvent() {
    const { id: currentEventId } = useParams();
    const scrollerRef = useRef(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cardWidth, setCardWidth] = useState(0);
    const gestureRef = useRef({ startX: 0, deltaX: 0, isDragging: false });
    const autoTimer = useRef(null);
    const interactingRef = useRef(false);

    const GAP_PX = 16;
    const AUTO_INTERVAL = 5000; // ms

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

    const loadEvents = async () => {
        try {
            setLoading(true);
            const now = new Date();
            
            // Lấy sự kiện
            const { items: fetched } = await fetchAllEvents({
                page: 1,
                per_page: 50, // Lấy đủ để có 5 sự kiện sắp tới
                order_by: "event_start_time",
                order_dir: "asc",
            });

            if (!Array.isArray(fetched)) {
                setEvents([]);
                return;
            }

            // Lọc: chỉ lấy sự kiện sắp tới (chưa bắt đầu) và loại trừ sự kiện hiện tại
            let filtered = fetched.filter((event) => {
                // Loại trừ sự kiện hiện tại đang xem
                if (currentEventId && (event.event_id == currentEventId || event.id == currentEventId)) {
                    return false;
                }
                
                // Chỉ lấy sự kiện sắp tới (event_start_time > now)
                const startTime = event.event_start_time ? new Date(event.event_start_time) : null;
                if (!startTime) return false;
                
                return startTime > now;
            });

            // Sắp xếp theo thời gian bắt đầu (sắp tới gần nhất)
            filtered.sort((a, b) => {
                const timeA = a.event_start_time ? new Date(a.event_start_time) : new Date(0);
                const timeB = b.event_start_time ? new Date(b.event_start_time) : new Date(0);
                return timeA - timeB;
            });

            // Chỉ lấy 5 sự kiện sắp tới gần nhất
            setEvents(filtered.slice(0, 5));
        } catch (err) {
            console.error("Lỗi load sự kiện:", err);
            setEvents([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEvents();
    }, [currentEventId]);

    // Đo card width và padding
    useEffect(() => {
        const updateCardWidth = () => {
            const el = scrollerRef.current?.querySelector(".event-card");
            if (!el) return;
            const w = el.getBoundingClientRect().width + GAP_PX;
            setCardWidth(w);
        };
        
        // Đợi một chút để đảm bảo DOM đã render
        const timer = setTimeout(updateCardWidth, 100);
        window.addEventListener('resize', updateCardWidth);
        
        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', updateCardWidth);
        };
    }, [events.length]);

    // Đặt scroll về giữa sau khi render
    useEffect(() => {
        if (!scrollerRef.current || events.length === 0 || cardWidth === 0) return;
        // Đợi một chút để đảm bảo DOM đã render hoàn toàn
        const timer = setTimeout(() => {
            const c = scrollerRef.current;
            if (!c) return;
            // Scroll về giữa để đảm bảo có khoảng cách
            const middle = events.length * cardWidth;
            c.scrollLeft = middle;
        }, 150);
        return () => clearTimeout(timer);
    }, [events, cardWidth]);

    const goPrev = () => {
        const c = scrollerRef.current;
        if (!c || cardWidth === 0) return;
        c.scrollBy({ left: -cardWidth, behavior: "smooth" });
    };

    const goNext = () => {
        const c = scrollerRef.current;
        if (!c || cardWidth === 0) return;
        c.scrollBy({ left: cardWidth, behavior: "smooth" });
    };

    // Lặp vô hạn mượt
    const onScroll = () => {
        const c = scrollerRef.current;
        if (!c || events.length === 0) return;
        
        const maxScroll = cardWidth * events.length * 2;
        const middle = cardWidth * events.length;

        // Đảm bảo không scroll về vị trí quá gần lề trái
        if (c.scrollLeft < 10) {
            c.scrollLeft = middle + c.scrollLeft;
        } else if (c.scrollLeft > maxScroll - cardWidth * 0.5) {
            c.scrollLeft = c.scrollLeft - middle;
        }
    };

    // Gesture touch & mouse
    const startDrag = (x) => {
        interactingRef.current = true;
        clearInterval(autoTimer.current);
        gestureRef.current.startX = x;
        gestureRef.current.deltaX = 0;
        gestureRef.current.isDragging = true;
    };

    const moveDrag = (x) => {
        if (!gestureRef.current.isDragging) return;
        gestureRef.current.deltaX = x - gestureRef.current.startX;
    };

    const endDrag = () => {
        if (!gestureRef.current.isDragging) return;
        const dx = gestureRef.current.deltaX;
        gestureRef.current.isDragging = false;

        if (Math.abs(dx) >= cardWidth / 4) {
            if (dx < 0) goNext();
            else goPrev();
        }
        interactingRef.current = false;
        resumeAuto();
    };

    // Mouse events
    const onMouseDown = (e) => startDrag(e.clientX);
    const onMouseMove = (e) => moveDrag(e.clientX);
    const onMouseUp = () => endDrag();
    const onMouseLeave = () => endDrag();

    // Touch events
    const onTouchStart = (e) => startDrag(e.touches[0].clientX);
    const onTouchMove = (e) => moveDrag(e.touches[0].clientX);
    const onTouchEnd = () => endDrag();

    // Autoplay
    const resumeAuto = () => {
        clearInterval(autoTimer.current);
        autoTimer.current = setInterval(() => {
            if (!interactingRef.current) goNext();
        }, AUTO_INTERVAL);
    };

    useEffect(() => {
        if (events.length > 0) {
            resumeAuto();
        }
        return () => clearInterval(autoTimer.current);
    }, [events, cardWidth]);

    const formatDateTime = (dateTimeStr) => {
        if (!dateTimeStr) return { time: "", date: "" };
        const date = new Date(dateTimeStr);
        const timeStr = date.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
        });
        const dateStr = date.toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
        return { time: timeStr, date: dateStr };
    };

    const truncate = (text, max) =>
        typeof text === "string" && text.length > max
            ? text.slice(0, max).trimEnd() + "…"
            : text;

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

    const extended = events.length > 0 ? [...events, ...events, ...events] : [];

    if (loading) {
        return (
            <div className="mt-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Sự kiện khác</h2>
                    <div className="flex justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (events.length === 0) {
        return (
            <div className="mt-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Sự kiện khác</h2>
                    <p className="text-gray-500 text-center py-8">Không có sự kiện sắp tới nào khác</p>
                </div>
            </div>
        );
    }

    return (
        <div className="mt-12 mb-12 md:mb-16 relative w-full">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Sự kiện khác</h2>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={goPrev}
                            className="p-2 rounded-full bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
                            aria-label="Trước"
                        >
                            <svg
                                className="w-4 h-4 text-gray-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 19l-7-7 7-7"
                                />
                            </svg>
                        </button>
                        <button
                            onClick={goNext}
                            className="p-2 rounded-full bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
                            aria-label="Sau"
                        >
                            <svg
                                className="w-4 h-4 text-gray-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 5l7 7-7 7"
                                />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Carousel container - nằm trong container với padding */}
            <div className="w-full overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div
                        ref={scrollerRef}
                        onScroll={onScroll}
                        onMouseDown={onMouseDown}
                        onMouseMove={onMouseMove}
                        onMouseUp={onMouseUp}
                        onMouseLeave={onMouseLeave}
                        onTouchStart={onTouchStart}
                        onTouchMove={onTouchMove}
                        onTouchEnd={onTouchEnd}
                        className="flex overflow-x-hidden no-scrollbar snap-x snap-mandatory cursor-grab active:cursor-grabbing"
                    >
                        {/* Padding trái để có khoảng cách lề */}
                        <div className="flex-shrink-0 w-0"></div>
                {extended.map((event, idx) => {
                    const { time, date } = formatDateTime(event.event_start_time);
                    const eventId = event.event_id || event.id;
                    return (
                        <Link
                            key={`${eventId}-${idx}`}
                            to={`/event/${eventId}`}
                            className="event-card snap-start flex-shrink-0 w-[280px] sm:w-[320px] md:w-[360px] lg:w-[calc((100%-4rem-2rem)/3)] lg:max-w-[420px] group"
                            style={{
                                marginRight: '1rem'
                            }}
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

                                <div className="p-4 space-y-2.5 flex-1 flex flex-col">
                                    <h3 className="font-semibold text-gray-800 line-clamp-2 leading-tight min-h-[40px]">
                                        {truncate(event.event_title, 60)}
                                    </h3>

                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <svg
                                            className="w-4 h-4 flex-shrink-0"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                            />
                                        </svg>
                                        <span>
                                            {time && date ? `${time} - ${date}` : date || "Chưa xác định"}
                                        </span>
                                </div>

                                    <div className="flex items-start gap-2 text-sm text-gray-600 min-h-[36px]">
                                        <svg
                                            className="w-4 h-4 flex-shrink-0 mt-0.5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                            />
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                            />
                                        </svg>
                                        <span className="line-clamp-2 break-words">
                                            {event.event_location || "Chưa xác định"}
                                        </span>
                    </div>

                                    {event.organizer_name && (
                                        <div className="flex items-center gap-2 text-sm text-gray-500 min-h-[18px]">
                                            <svg
                                                className="w-4 h-4 flex-shrink-0"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                                                />
                                            </svg>
                                            <span className="line-clamp-1">
                                                {truncate(event.organizer_name, 40)}
                </span>
                                        </div>
                                    )}

                                    <div className="mt-auto flex items-center justify-between pt-2 border-t border-gray-100">
                                        <div className="flex items-center gap-1 text-xs text-gray-500">
                                            <svg
                                                className="w-3 h-3"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                                                />
                                            </svg>
                                            <span>
                                                Tối đa {event.event_max_participants || "N/A"} người
                                            </span>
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
                        {/* Padding phải để có khoảng cách lề */}
                        <div className="flex-shrink-0 w-0"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}