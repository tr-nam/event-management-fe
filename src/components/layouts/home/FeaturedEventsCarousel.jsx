import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { fetchFeaturedEvents } from "@/api/events";

export default function FeaturedEventsCarousel() {
    const scrollerRef = useRef(null);
    const [events, setEvents] = useState([]);
    const [index, setIndex] = useState(0);
    const [cardWidth, setCardWidth] = useState(0);

    // Touch gesture state (mobile)
    const gestureRef = useRef({ startX: 0, deltaX: 0, handled: false, startTime: 0, locking: false });
    const autoTimerRef = useRef(null);
    const interactingRef = useRef(false);

    const loadFeatured = async () => {
        try {
            const list = await fetchFeaturedEvents(5);
            if (Array.isArray(list) && list.length > 0) {
                setEvents(list);
                setIndex(0);
                scrollerRef.current?.scrollTo({ left: 0, behavior: 'auto' });
                return;
            }
        } catch {}
        // Mock data fallback (5 items: only title and image)
        setEvents([
            { id: 1, title: "Concert: A NIGHT OF FAVORITE FILM MUSIC", image: "/images/banner_tansinhvien_tdc_v1.png" },
            { id: 2, title: "Khóa nâng cao: Giàu toàn diện - RISE IN FULL", image: "/images/FPTTele.jpg" },
            { id: 3, title: "Nhạc kịch Once On This Island", image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop" },
            { id: 4, title: "Tech Meetup: Vanguard Summit 2025", image: "https://images.unsplash.com/photo-1515162305283-9d5e5fcd0a3a?q=80&w=1200&auto=format&fit=crop" },
            { id: 5, title: "Workshop: UI/UX Design Bootcamp", image: "https://images.unsplash.com/photo-1475724017904-b712052c192a?q=80&w=1200&auto=format&fit=crop" },
        ]);
        setIndex(0);
        scrollerRef.current?.scrollTo({ left: 0, behavior: 'auto' });
    };

    useEffect(() => { loadFeatured(); }, []);

    const GAP_PX = 12; // gap-3

    const palettes = [
        { bg: "bg-violet-100", s1: "bg-violet-400", s2: "bg-fuchsia-300" },
        { bg: "bg-pink-100", s1: "bg-pink-400", s2: "bg-rose-300" },
        { bg: "bg-amber-100", s1: "bg-amber-400", s2: "bg-orange-300" },
        { bg: "bg-emerald-100", s1: "bg-emerald-400", s2: "bg-teal-300" },
        { bg: "bg-sky-100", s1: "bg-sky-400", s2: "bg-cyan-300" },
    ];

    const truncate = (text, max) => (typeof text === "string" && text.length > max ? text.slice(0, max).trimEnd() + "…" : text);

    // Measure card width once items rendered
    useEffect(() => {
        const el = scrollerRef.current?.querySelector('.fe-card');
        if (!el) return;
        const w = el.getBoundingClientRect().width + GAP_PX;
        setCardWidth(w);
    }, [events.length]);

    // Manage autoplay (pause while interacting)
    useEffect(() => {
        const container = scrollerRef.current;
        if (!container || events.length === 0 || cardWidth === 0) return;
        if (autoTimerRef.current) clearInterval(autoTimerRef.current);
        autoTimerRef.current = setInterval(() => {
            if (interactingRef.current) return; // skip while touching
            const next = index + 1;
            if (next >= events.length) {
                container?.scrollTo({ left: 0, behavior: 'smooth' });
                setIndex(0);
                setTimeout(() => container?.scrollTo({ left: 0, behavior: 'auto' }), 500);
            } else {
                container?.scrollTo({ left: next * cardWidth, behavior: 'smooth' });
                setIndex(next);
            }
        }, 4000);
        return () => {
            if (autoTimerRef.current) clearInterval(autoTimerRef.current);
        };
    }, [events.length, cardWidth, index]);

    const goPrev = () => {
        if (events.length === 0 || cardWidth === 0) return;
        const container = scrollerRef.current;
        const prev = index - 1;
        if (prev < 0) {
            const targetIndex = events.length - 1;
            container?.scrollTo({ left: (events.length + targetIndex) * cardWidth, behavior: 'smooth' });
            setIndex(targetIndex);
            setTimeout(() => container?.scrollTo({ left: targetIndex * cardWidth, behavior: 'auto' }), 500);
        } else {
            container?.scrollTo({ left: prev * cardWidth, behavior: 'smooth' });
            setIndex(prev);
        }
    };

    const goNext = () => {
        if (events.length === 0 || cardWidth === 0) return;
        const container = scrollerRef.current;
        const next = index + 1;
        if (next >= events.length) {
            container?.scrollTo({ left: 0, behavior: 'smooth' });
            setIndex(0);
            setTimeout(() => container?.scrollTo({ left: 0, behavior: 'auto' }), 500);
        } else {
            container?.scrollTo({ left: next * cardWidth, behavior: 'smooth' });
            setIndex(next);
        }
    };

    const stopAuto = () => { if (autoTimerRef.current) clearInterval(autoTimerRef.current); };
    const resumeAutoSoon = () => {
        if (autoTimerRef.current) clearInterval(autoTimerRef.current);
        autoTimerRef.current = setInterval(() => {
            if (interactingRef.current) return;
            goNext();
        }, 4000);
    };

    // Lock native momentum and cap movement
    const onTouchStart = (e) => {
        const touch = e.touches && e.touches[0];
        if (!touch) return;
        interactingRef.current = true;
        stopAuto();
        gestureRef.current.startX = touch.clientX;
        gestureRef.current.deltaX = 0;
        gestureRef.current.startTime = Date.now();
        gestureRef.current.handled = false;
        gestureRef.current.locking = true;
        scrollerRef.current?.scrollTo({ left: index * cardWidth, behavior: 'auto' });
    };
    const onTouchMove = (e) => {
        const touch = e.touches && e.touches[0];
        if (!touch) return;
        const dx = touch.clientX - gestureRef.current.startX; // >0 khi kéo sang phải
        gestureRef.current.deltaX = dx;
        const container = scrollerRef.current;
        const cap = Math.max(24, cardWidth * 0.25);
        const offset = Math.max(-cap, Math.min(cap, -dx));
        container?.scrollTo({ left: index * cardWidth + offset, behavior: 'auto' });
        // no preventDefault here to avoid passive listener error
    };
    const onTouchEnd = () => {
        const dx = gestureRef.current.deltaX;
        const duration = Date.now() - gestureRef.current.startTime;
        const THRESHOLD = Math.max(40, cardWidth * 0.2);
        const SLOW_MIN_MS = 80;
        if (gestureRef.current.handled) return;
        gestureRef.current.handled = true;
        if (Math.abs(dx) >= THRESHOLD || duration < SLOW_MIN_MS) {
            if (dx < 0) { goNext(); } else if (dx > 0) { goPrev(); }
        } else {
            scrollerRef.current?.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
        }
        interactingRef.current = false;
        gestureRef.current.locking = false;
        resumeAutoSoon();
    };

    return (
        <section className="w-full">
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-bold text-gray-800">Sự kiện nổi bật</h2>
                <div className="flex items-center gap-2">
                    <button
                        onClick={goPrev}
                        className="p-2 rounded-full bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
                        aria-label="Previous events"
                    >
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <button
                        onClick={goNext}
                        className="p-2 rounded-full bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
                        aria-label="Next events"
                    >
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>
            </div>

            <div 
                ref={scrollerRef} 
                className="flex overflow-x-auto gap-3 scrollbar-hide snap-x snap-mandatory snap-always cursor-grab active:cursor-grabbing touch-pan-y overscroll-x-contain"
                onWheel={(e) => {
                    // don't call preventDefault to avoid passive listener warning
                    if (e.deltaY > 0) {
                        goNext();
                    } else {
                        goPrev();
                    }
                }}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
            >
                {[...events, ...events].map((ev, idx) => {
                    const p = palettes[idx % palettes.length];
                    return (
                        <Link key={(ev.id || ev.event_id) + '-' + idx} to={`/event/${ev.id || ev.event_id}`} className="fe-card snap-start min-w-[240px] sm:min-w-[280px] md:min-w-[320px] group">
                            <div className={`relative rounded-3xl border border-input overflow-hidden shadow-sm transition-shadow ${p.bg}`}>
                                {/* Nền vector rõ ràng, nhiều màu */}
                                <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden transition-transform duration-200 group-hover:scale-[1.08]">
                                    {/* Trên nhạt */}
                                    <div className={`absolute -top-10 -left-16 w-[120px] h-[350px] rotate-[60deg] rounded-[48px] ${p.s1} opacity-20`} />
                                    {/* Oval đậm đặt gần top-right */}
                                    <div className={`absolute top-[100px] left-[-100px] w-[300px] h-[150px] md:w-[520px] md:h-[260px] rotate-[-20deg] rounded-full ${p.s2} opacity-80`} />
                                </div>
                                {/* Tiêu đề trên (cố định chiều cao, canh đáy để tránh hở) */}
                                <div className="relative z-10 px-4 h-[64px] sm:h-[72px] flex items-end pb-3">
                                    <h3 className="text-lg font-semibold leading-tight line-clamp-2">
                                        {truncate(ev.title || ev.event_title, 80)}
                                    </h3>
                                </div>
                                {/* Ảnh chính giữa */}
                                <div className="relative z-10 px-3 pb-6">
                                    <div className="rounded-2xl overflow-hidden aspect-[4/4] w-[92%] mx-auto shadow-sm">
                                        <img src={ev.image || ev.event_cover_image} alt={ev.title || ev.event_title} className="w-full h-full object-cover" />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}


