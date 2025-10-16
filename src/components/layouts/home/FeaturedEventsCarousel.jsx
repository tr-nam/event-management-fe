import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { fetchFeaturedEvents } from "@/api/events";

export default function FeaturedEventsCarousel() {
    const scrollerRef = useRef(null);
    const [events, setEvents] = useState([]);
    const [cardWidth, setCardWidth] = useState(0);
    const gestureRef = useRef({ startX: 0, deltaX: 0, isDragging: false });
    const autoTimer = useRef(null);
    const interactingRef = useRef(false);

    const GAP_PX = 12;
    const AUTO_INTERVAL = 4000; // ms

    const palettes = [
        { bg: "bg-violet-100", s1: "bg-violet-400", s2: "bg-fuchsia-300" },
        { bg: "bg-pink-100", s1: "bg-pink-400", s2: "bg-rose-300" },
        { bg: "bg-amber-100", s1: "bg-amber-400", s2: "bg-orange-300" },
        { bg: "bg-emerald-100", s1: "bg-emerald-400", s2: "bg-teal-300" },
        { bg: "bg-sky-100", s1: "bg-sky-400", s2: "bg-cyan-300" },
    ];

    const truncate = (text, max) =>
        typeof text === "string" && text.length > max
            ? text.slice(0, max).trimEnd() + "…"
            : text;

    const loadFeatured = async () => {
        try {
            const list = await fetchFeaturedEvents(5);
            setEvents(Array.isArray(list) ? list : []);
        } catch {
            setEvents([]);
        }
    };

    useEffect(() => {
        loadFeatured();
    }, []);

    // đo card width
    useEffect(() => {
        const el = scrollerRef.current?.querySelector(".fe-card");
        if (!el) return;
        const w = el.getBoundingClientRect().width + GAP_PX;
        setCardWidth(w);
    }, [events.length]);

    // sau khi render, đặt giữa (clone giữa)
    useEffect(() => {
        if (!scrollerRef.current || events.length === 0 || cardWidth === 0) return;
        const middle = events.length * cardWidth;
        scrollerRef.current.scrollLeft = middle;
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

    // lặp vô hạn mượt
    const onScroll = () => {
        const c = scrollerRef.current;
        if (!c || events.length === 0) return;
        const maxScroll = cardWidth * events.length * 2;
        const middle = cardWidth * events.length;

        // chỉ reset khi thật sự vượt biên
        if (c.scrollLeft < cardWidth * 0.5) {
            c.scrollLeft = middle + c.scrollLeft;
        } else if (c.scrollLeft > maxScroll - cardWidth * 0.5) {
            c.scrollLeft = c.scrollLeft - middle;
        }
    };

    // gesture touch & mouse: chặn lướt nhanh, chỉ qua 1 card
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

    // autoplay xoay vòng
    const resumeAuto = () => {
        clearInterval(autoTimer.current);
        autoTimer.current = setInterval(() => {
            if (!interactingRef.current) goNext();
        }, AUTO_INTERVAL);
    };

    useEffect(() => {
        resumeAuto();
        return () => clearInterval(autoTimer.current);
    }, [events, cardWidth]);

    const onImgError = (e) => {
        const img = e.currentTarget;
        img.onerror = null;
        img.src = "/assets/no-image.svg";
    };

    const extended = [...events, ...events, ...events]; // lặp 3 lần

    return (
        <section className="w-full mt-6 md:mt-8 relative z-0 select-none">
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-bold text-gray-800">Sự kiện nổi bật</h2>
                <div className="flex items-center gap-2">
                    <button
                        onClick={goPrev}
                        className="p-2 rounded-full bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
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
                className="flex overflow-x-hidden no-scrollbar gap-3 snap-x snap-mandatory cursor-grab active:cursor-grabbing"
            >
                {extended.map((ev, idx) => {
                    const p = palettes[idx % palettes.length];
                    const id = ev.id || ev.event_id;
                    const title = ev.title || ev.event_title;
                    const cover =
                        ev.image || ev.event_cover_image || "/assets/no-image.svg";
                    return (
                        <Link
                            key={`${id}-${idx}`}
                            to={`/event/${id}`}
                            className="fe-card snap-start min-w-[240px] sm:min-w-[280px] md:min-w-[320px] group"
                        >
                            <div
                                className={`relative rounded-3xl border border-input overflow-hidden shadow-sm transition-shadow ${p.bg}`}
                            >
                                <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden transition-transform duration-200 group-hover:scale-[1.08]">
                                    <div
                                        className={`absolute -top-10 -left-16 w-[120px] h-[350px] rotate-[60deg] rounded-[48px] ${p.s1} opacity-20`}
                                    />
                                    <div
                                        className={`absolute top-[100px] left-[-100px] w-[300px] h-[150px] md:w-[520px] md:h-[260px] rotate-[-20deg] rounded-full ${p.s2} opacity-80`}
                                    />
                                </div>
                                <div className="relative z-[1] px-4 h-[64px] sm:h-[72px] flex items-end pb-3">
                                    <h3 className="text-lg font-semibold leading-tight line-clamp-2">
                                        {truncate(title, 80)}
                                    </h3>
                                </div>
                                <div className="relative z-[1] px-3 pb-6">
                                    <div className="rounded-2xl overflow-hidden aspect-[4/4] w-[92%] mx-auto shadow-sm bg-gray-100">
                                        <img
                                            src={cover}
                                            alt={title}
                                            onError={onImgError}
                                            className="w-full h-full object-cover"
                                        />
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
