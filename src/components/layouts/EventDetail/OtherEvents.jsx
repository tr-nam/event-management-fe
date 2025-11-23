import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchAllEvents } from "@/api/events";
import ImageWithFallback from "@/components/ui/ImageWithFallback";
import { Button } from "@/components/ui/button";

export default function OtherEvent() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(1);
    const PER_PAGE = 6;

    const loadEvents = async (reset = false) => {
        try {
            if (!reset) setLoadingMore(true);

            const { items: fetched } = await fetchAllEvents({
                page: reset ? 1 : page,
                per_page: PER_PAGE,
                order_by: "event_start_time",
                order_dir: "desc",
            });

            if (!Array.isArray(fetched)) return;

            if (reset) {
                setEvents(fetched);
                setPage(2);
            } else {
                setEvents((prev) => [...prev, ...fetched]);
                setPage((prev) => prev + 1);
            }
        } catch (err) {
            console.error("Lỗi load sự kiện:", err);
        } finally {
            if (reset) setLoading(false);
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        loadEvents(true);
    }, []);

    const formatDateTime = (dateTimeStr) => {
        const date = new Date(dateTimeStr);
        return date.toLocaleDateString("vi-VN");
    };

    return (
        <div className="mt-12 animate-fade-in p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4 ml-1 tracking-tight">
                Sự kiện nổi bật / Mới nhất
            </h2>

            {/* Loading */}
            {loading ? (
                <p className="text-gray-500 py-4 ml-1 animate-pulse">Đang tải sự kiện nổi bật…</p>
            ) : events.length === 0 ? (
                <p className="text-gray-500 py-4 ml-1">Không có sự kiện nổi bật</p>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {events.map((event, index) => (
                            <Link
                                key={event.event_id}
                                to={`/event/${event.event_id}`}
                                className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
                                style={{ animation: `fadeUp 0.4s ease forwards`, animationDelay: `${index * 0.05}s` }}
                            >
                                <div className="relative aspect-[16/9] overflow-hidden">
                                    <ImageWithFallback
                                        src={event.event_cover_image}
                                        alt={event.event_title}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-70 group-hover:opacity-40 transition duration-300" />
                                </div>

                                <div className="p-4 space-y-2">
                                    <h3 className="font-semibold text-gray-900 line-clamp-2 leading-tight">
                                        {event.event_title}
                                    </h3>

                                    <p className="text-sm text-gray-600 flex items-center gap-1">
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        {formatDateTime(event.event_start_time)}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Load More Button */}
                    <div className="flex justify-center mt-8">
                        <Button
                            onClick={() => loadEvents(false)}
                            disabled={loadingMore}
                            className="px-7 py-3 bg-blue-600 text-white rounded-xl shadow hover:bg-blue-700 hover:shadow-lg transition-all disabled:opacity-50"
                        >
                            {loadingMore ? (
                                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full border-2 border-white border-b-transparent animate-spin"></div>
                  Đang tải…
                </span>
                            ) : (
                                "Xem thêm sự kiện"
                            )}
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
}

/* Fade-up animation */
const style = document.createElement("style");
style.innerHTML = `
@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
`;
document.head.appendChild(style);