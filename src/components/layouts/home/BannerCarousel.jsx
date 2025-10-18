import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
// import { fetchMediaBanners } from "@/api/Banner/banner.js";

// Hiển thị carousel banner từ bảng media_banners với ảnh và link chi tiết
export default function BannerCarousel({ fallbackImageUrl = "/images/banner_tansinhvien_tdc_v1.png", fallbackImages = ["/images/banner_tansinhvien_tdc_v1.png", "/images/FPTTele.jpg"], imageFit = "contain" }) {
    const [banners, setBanners] = useState([]);
    const [current, setCurrent] = useState(0);
    const timerRef = useRef(null);
    const objectFitClass = imageFit === "contain" ? "object-contain" : "object-cover";

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const data = await fetchMediaBanners();
                if (!mounted) return;
                const now = new Date();
                const filtered = data.filter((b) => {
                    const from = b.media_publish_from ? new Date(b.media_publish_from) : null;
                    const to = b.media_publish_to ? new Date(b.media_publish_to) : null;
                    if (from && now < from) return false;
                    if (to && now > to) return false;
                    return true;
                });
                setBanners(filtered);
                setCurrent(0);
            } catch (e) {
                // Bỏ qua lỗi, có thể hiển thị fallback nếu cần
            }
        })();
        return () => { mounted = false; };
    }, []);

    // Tạo danh sách dự phòng để test carousel khi không có dữ liệu từ API
    const fallbackBanners = useMemo(() => {
        const list = Array.isArray(fallbackImages) && fallbackImages.length > 0 ? fallbackImages : [fallbackImageUrl];
        return list.map((url, idx) => ({
            media_id: `fallback-${idx + 1}`,
            media_title: `Banner dự phòng ${idx + 1}`,
            media_image_url: url,
        }));
    }, [fallbackImages, fallbackImageUrl]);

    const displayBanners = banners.length > 0 ? banners : fallbackBanners;

    // Tự động chuyển slide
    useEffect(() => {
        if (displayBanners.length <= 1) return;
        timerRef.current = setInterval(() => {
            setCurrent((idx) => (idx + 1) % displayBanners.length);
        }, 4000);
        return () => clearInterval(timerRef.current);
    }, [displayBanners.length]);

    const goPrev = () => {
        setCurrent((idx) => (idx - 1 + displayBanners.length) % displayBanners.length);
    };
    const goNext = () => {
        setCurrent((idx) => (idx + 1) % displayBanners.length);
    };

    const isInternal = (url) => typeof url === "string" && url.startsWith("/");

    const currentBanner = useMemo(() => displayBanners[current] || null, [displayBanners, current]);

    // Tạo href ưu tiên: media_detail_link -> /event/<id> nếu có event_id liên quan
    const getBannerHref = (b) => {
        if (!b) return undefined;
        if (b.media_detail_link) return b.media_detail_link;
        const possibleId = b.event_id || b.media_event_id || b.media_link_event_id || b.media_id;
        return possibleId ? `/event/${possibleId}` : undefined;
    };

    const href = getBannerHref(currentBanner);

    const ImageWrapper = ({ children, href }) => {
        if (href && isInternal(href)) return <Link to={href}>{children}</Link>;
        if (href) return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
        return children;
    };

    return (
        <section className="relative w-full">
            <div className="relative w-full aspect-[16/9] md:aspect-[21/9] overflow-hidden rounded-xl md:rounded-2xl">
                {/* Lớp nền dưới ảnh: màu nền + SVG trang trí, luôn nằm bên trong container và dưới ảnh */}
                <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-white to-white/70" />
                    {/* SVG 1: góc trái trên - wobble nhẹ */}
                    <svg aria-hidden="true" className="absolute -top-12 -left-12 w-[320px] h-[320px] md:w-[460px] md:h-[460px] opacity-90 animate-blob-wobble" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <radialGradient id="grad1" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.55"/>
                                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.15"/>
                            </radialGradient>
                        </defs>
                        <circle cx="200" cy="200" r="200" fill="url(#grad1)"/>
                    </svg>
                    {/* SVG 2: góc phải trên - slide trái/phải */}
                    <svg aria-hidden="true" className="absolute -top-10 -right-6 w-[340px] h-[340px] md:w-[460px] md:h-[460px] opacity-90 animate-blob-slide" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="grad2" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.35"/>
                                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.25"/>
                            </linearGradient>
                        </defs>
                        <path fill="url(#grad2)" d="M426.1,578.1c-52.7,23.9-124.9,24.1-181.7-6.2c-56.8-30.2-97.9-91.6-115.6-154.7c-17.7-63.1-12-127.9,20.7-181.8c32.8-53.9,93.3-96.9,157.4-104.4c64.1-7.6,131.7,20.5,175.2,70.4c43.5,49.8,62.8,121.3,49.9,184.2c-12.9,62.9-58.2,116.4-106,150.3c-47.8,33.9-96.9,18.3-0.0,0z"/>
                    </svg>
                    {/* SVG 2b: điểm nhấn góc phải trên sát mép để che hở */}
                    <svg aria-hidden="true" className="absolute -top-6 -right-4 w-[160px] h-[160px] md:w-[220px] md:h-[220px] opacity-80 animate-blob-float" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <radialGradient id="grad2b" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.55"/>
                                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.18"/>
                            </radialGradient>
                        </defs>
                        <circle cx="200" cy="200" r="200" fill="url(#grad2b)"/>
                    </svg>
                    {/* SVG 3: góc trái dưới - nhỏ hơn để cân đối */}
                    <svg aria-hidden="true" className="absolute -bottom-10 left-2 w-[180px] h-[180px] md:w-[240px] md:h-[240px] opacity-70 animate-blob-float" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <radialGradient id="grad3" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.45"/>
                                <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.15"/>
                            </radialGradient>
                        </defs>
                        <circle cx="200" cy="200" r="200" fill="url(#grad3)"/>
                    </svg>

                    {/* SVG 4: góc phải dưới - blob mảnh */}
                    <svg aria-hidden="true" className="absolute -bottom-12 -right-8 w-[220px] h-[220px] md:w-[280px] md:h-[280px] opacity-70 animate-blob-drift" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="grad4" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.28"/>
                                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.18"/>
                            </linearGradient>
                        </defs>
                        <path fill="url(#grad4)" d="M426.1,578.1c-52.7,23.9-124.9,24.1-181.7-6.2c-56.8-30.2-97.9-91.6-115.6-154.7c-17.7-63.1-12-127.9,20.7-181.8c32.8-53.9,93.3-96.9,157.4-104.4c64.1-7.6,131.7,20.5,175.2,70.4c43.5,49.8,62.8,121.3,49.9,184.2c-12.9,62.9-58.2,116.4-106,150.3c-47.8,33.9-96.9,18.3-0.0, 0z"/>
                    </svg>

                    {/* Dải gradient mảnh trên mép để chuyển tiếp tự nhiên */}
                    <div className="absolute top-0 left-0 right-0 h-10 md:h-14 bg-gradient-to-b from-sky-100/60 to-transparent" />
                </div>
                <ImageWrapper href={href}>
                    <img
                        src={currentBanner.media_image_url || fallbackImageUrl}
                        alt={currentBanner.media_title || "Banner"}
                        loading="lazy"
                        className={`absolute inset-0 z-10 w-full h-full ${objectFitClass} object-center ${href ? 'cursor-pointer' : ''}`}
                        aria-label={href ? 'Đi tới chi tiết sự kiện' : undefined}
                    />
                </ImageWrapper>
            </div>

            {/* Điều khiển chuyển slide */}
            {displayBanners.length > 1 && (
                <div className="absolute inset-0 z-20 flex items-center justify-between px-1 sm:px-2 md:px-4 pointer-events-none">
                    <button
                        aria-label="Prev"
                        onClick={goPrev}
                        className="pointer-events-auto size-7 sm:size-8 md:size-10 rounded-full bg-black/30 hover:bg-black/40 text-white grid place-items-center"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="size-4 sm:size-5 md:size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <button
                        aria-label="Next"
                        onClick={goNext}
                        className="pointer-events-auto size-7 sm:size-8 md:size-10 rounded-full bg-black/30 hover:bg-black/40 text-white grid place-items-center"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="size-4 sm:size-5 md:size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                        </svg>
                    </button>
                </div>
            )}

            {/* Dots */}
            {displayBanners.length > 1 && (
                <div className="absolute bottom-1 sm:bottom-2 left-0 right-0 z-20 flex items-center justify-center gap-1.5 sm:gap-2 pointer-events-none">
                    {displayBanners.map((_, i) => (
                        <button
                            key={i}
                            aria-label={`Go to slide ${i + 1}`}
                            onClick={() => setCurrent(i)}
                            className={
                                (i === current ? "bg-white" : "bg-white/50 hover:bg-white/70") +
                                " pointer-events-auto w-2 h-2 sm:w-2.5 sm:h-2.5 md:w-3 md:h-3 rounded-full"
                            }
                        />
                    ))}
                </div>
            )}
        </section>
    );
}


