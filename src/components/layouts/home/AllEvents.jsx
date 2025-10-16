import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAllEvents } from "@/api/events";
import { Button } from "@/components/ui/button";

export default function AllEvents() {
    // ---- MOCK (XÓA KHI KẾT NỐI BACKEND THẬT) ----
    const MOCK_EVENTS = [
        {
            event_id: 1,
            event_code: "LEAD2025",
            event_title: "Diễn đàn chuyển hóa Lãnh Đạo & Tổ Chức 2025",
            event_description: "Ra quyết định trong thời kỳ bất định",
            event_start_time: "2025-10-10 08:30:00",
            event_end_time: "2025-10-10 12:00:00",
            event_location: "THISKYHALL SALA",
            event_max_participants: 500,
            event_type: 1,
            event_organizer_id: 1,
            faculty_id: 1,
            event_cover_image: "/images/banner_tansinhvien_tdc_v1.png",
            organizer_name: "NEWING COMPANY LIMITED"
        },
        {
            event_id: 2,
            event_code: "VAAFEST2025",
            event_title: "Lễ hội Văn hóa VAAFEST 2025",
            event_description: "Sự kiện văn hóa hàng không lớn nhất năm",
            event_start_time: "2025-10-12 17:00:00",
            event_end_time: "2025-10-12 22:00:00",
            event_location: "Cơ sở 2 – Học viện Hàng không Việt Nam",
            event_max_participants: 1000,
            event_type: 2,
            event_organizer_id: 2,
            faculty_id: 2,
            event_cover_image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop",
            organizer_name: "Đoàn Thanh Niên - Hội Sinh Viên VAA"
        },
        {
            event_id: 3,
            event_code: "CLIMATE2025",
            event_title: "Climate Tech Showcase 2025",
            event_description: "Triển lãm công nghệ xanh và bền vững",
            event_start_time: "2025-10-17 09:00:00",
            event_end_time: "2025-10-17 20:00:00",
            event_location: "The RMIT University - 702 Nguyen Van Linh",
            event_max_participants: 300,
            event_type: 3,
            event_organizer_id: 3,
            faculty_id: 3,
            event_cover_image: "https://images.unsplash.com/photo-1515162305283-9d5e5fcd0a3a?q=80&w=1200&auto=format&fit=crop",
            organizer_name: "New Energy Nexus Việt Nam"
        },
        {
            event_id: 4,
            event_code: "TECH2025",
            event_title: "Tech Meetup: Vanguard Summit 2025",
            event_description: "Hội nghị công nghệ tiên phong",
            event_start_time: "2025-10-20 14:00:00",
            event_end_time: "2025-10-20 18:00:00",
            event_location: "FPT University - Hà Nội",
            event_max_participants: 200,
            event_type: 1,
            event_organizer_id: 4,
            faculty_id: 4,
            event_cover_image: "https://images.unsplash.com/photo-1475724017904-b712052c192a?q=80&w=1200&auto=format&fit=crop",
            organizer_name: "FPT Technology"
        },
        {
            event_id: 5,
            event_code: "DESIGN2025",
            event_title: "Workshop: UI/UX Design Bootcamp",
            event_description: "Khóa học thiết kế giao diện chuyên sâu",
            event_start_time: "2025-10-25 09:00:00",
            event_end_time: "2025-10-25 17:00:00",
            event_location: "Design Hub - TP.HCM",
            event_max_participants: 50,
            event_type: 2,
            event_organizer_id: 5,
            faculty_id: 5,
            event_cover_image: "https://images.unsplash.com/photo-1551650975-87deedd944c3?q=80&w=1200&auto=format&fit=crop",
            organizer_name: "Design Academy"
        },
        {
            event_id: 6,
            event_code: "MUSIC2025",
            event_title: "Concert: A NIGHT OF FAVORITE FILM MUSIC",
            event_description: "Đêm nhạc phim yêu thích",
            event_start_time: "2025-10-30 19:30:00",
            event_end_time: "2025-10-30 22:00:00",
            event_location: "Nhà hát Thành phố Hồ Chí Minh",
            event_max_participants: 800,
            event_type: 3,
            event_organizer_id: 6,
            faculty_id: 6,
            event_cover_image: "/images/FPTTele.jpg",
            organizer_name: "Music Society"
        }
    ];

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const PER_PAGE = 6;

    // Gọi API lấy tất cả sự kiện (đúng database) – fallback mock nếu lỗi
    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                const { items: fetched, pagination } = await fetchAllEvents({ page: 1, per_page: PER_PAGE, order_by: 'event_start_time', order_dir: 'asc' });
                if (Array.isArray(fetched) && fetched.length > 0) {
                    setItems(fetched);
                    setHasMore(pagination?.current_page < pagination?.last_page || fetched.length === PER_PAGE);
                    setPage(1);
                    return;
                }
            } catch {}
            setItems(MOCK_EVENTS.slice(0, PER_PAGE));
            setHasMore(MOCK_EVENTS.length > PER_PAGE);
        })().finally(() => setLoading(false));
    }, []);

    const loadMore = async () => {
        const nextPage = page + 1;
        try {
            const { items: fetched, pagination } = await fetchAllEvents({ page: nextPage, per_page: PER_PAGE, order_by: 'event_start_time', order_dir: 'asc' });
            if (Array.isArray(fetched) && fetched.length > 0) {
                setItems((prev) => {
                    const prevIds = new Set(prev.map((e) => e.event_id));
                    const merged = [...prev, ...fetched.filter((e) => !prevIds.has(e.event_id))];
                    return merged;
                });
                setPage(nextPage);
                setHasMore(pagination?.current_page < pagination?.last_page || fetched.length === PER_PAGE);
                return;
            }
            setHasMore(false);
        } catch {
            // Fallback mock: nếu có thêm trong MOCK thì lấy tiếp theo
            const start = nextPage * PER_PAGE - PER_PAGE;
            const more = MOCK_EVENTS.slice(start, start + PER_PAGE);
            if (more.length > 0) {
                setItems((prev) => [...prev, ...more]);
                setPage(nextPage);
                setHasMore(MOCK_EVENTS.length > start + PER_PAGE);
            } else {
                setHasMore(false);
            }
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
            weekday: 'long',
            day: '2-digit',
            month: '2-digit'
        });
        return { time: timeStr, date: dateStr };
    };

    const truncate = (text, max) => (typeof text === "string" && text.length > max ? text.slice(0, max).trimEnd() + "…" : text);

    if (loading && items.length === 0) {
        return (
            <section className="w-full py-10 text-center text-gray-500">Đang tải sự kiện...</section>
        );
    }

    return (
        <section className="w-full">
            <div className="flex items-center justify-start mb-6">
                <h2 className="text-xl font-bold text-gray-800">Tất cả sự kiện</h2>
            </div>

            {/* Desktop: 2 rows x 3 cards, Mobile: 1 column */}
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
                                {/* Ảnh bìa */}
                                <div className="relative aspect-[16/9] overflow-hidden">
                                    <img 
                                        src={event.event_cover_image} 
                                        alt={event.event_title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    {/* Overlay gradient */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                                </div>

                                {/* Nội dung */}
                                <div className="p-3 space-y-2.5 flex-1 flex flex-col">
                                    {/* Tiêu đề */}
                                    <h3 className="font-semibold text-gray-800 line-clamp-2 leading-tight min-h-[40px]">
                                        {truncate(event.event_title, 60)}
                                    </h3>

                                    {/* Thời gian */}
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>{time} - {date}</span>
                                    </div>

                                    {/* Địa điểm */}
                                    <div className="flex items-start gap-2 text-sm text-gray-600 min-h-[36px]">
                                        <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        <span className="line-clamp-2">{truncate(event.event_location, 50)}</span>
                                    </div>

                                    {/* Tổ chức bởi */}
                                    <div className="flex items-center gap-2 text-sm text-gray-500 min-h-[18px]">
                                        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                        <span className="line-clamp-1">{truncate(event.organizer_name, 40)}</span>
                                    </div>

                                    {/* Số lượng tham gia */}
                                    <div className="mt-auto flex items-center justify-between pt-2 border-top border-gray-100">
                                        <div className="flex items-center gap-1 text-xs text-gray-500">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 0 1 4 0zM7 10a2 2 0 11-4 0 2 2 0 0 1 4 0z" />
                                            </svg>
                                            <span>Tối đa {event.event_max_participants} người</span>
                                        </div>
                                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                                            {event.event_code}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>

            {/* Nút Xem thêm */}
            {hasMore && (
                <div className="flex justify-center mt-8">
                    <Button onClick={loadMore} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white">
                        Xem thêm
                    </Button>
                </div>
            )}
        </section>
    );
}
