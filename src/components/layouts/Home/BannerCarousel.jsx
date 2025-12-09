import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import BannerApi from "@/api/Banner/banner.js"; // ✅ import file API
export default function BannerCarousel({
                                           fallbackImageUrl = "/images/banner_tansinhvien_tdc_v1.png",
                                           fallbackImages = ["/images/banner_tansinhvien_tdc_v1.png", "/images/FPTTele.jpg"],
                                           imageFit = "contain",
                                       }) {
    const [banners, setBanners] = useState([]);
    const [current, setCurrent] = useState(0);
    const timerRef = useRef(null);
    const objectFitClass = imageFit === "contain" ? "object-contain" : "object-cover";

    // 🧭 Lấy banner từ API
    useEffect(() => {
        const fetchBanners = async () => {
            const data = await BannerApi.getActive();
            setBanners(data);
        };
        fetchBanners();
    }, []);

    // 🖼️ Nếu không có banner DB thì fallback
    const displayBanners = useMemo(() => {
        if (banners.length > 0) return banners;

        const list =
            Array.isArray(fallbackImages) && fallbackImages.length > 0
                ? fallbackImages
                : [fallbackImageUrl];

        return list.map((url, idx) => ({
            media_id: `fallback-${idx + 1}`,
            media_title: `Banner ${idx + 1}`,
            media_image_url: url,
        }));
    }, [banners, fallbackImages, fallbackImageUrl]);

    // 🎞️ Auto slide
    useEffect(() => {
        if (displayBanners.length <= 1) return;
        timerRef.current = setInterval(() => {
            setCurrent((idx) => (idx + 1) % displayBanners.length);
        }, 4000);
        return () => clearInterval(timerRef.current);
    }, [displayBanners.length]);

    const currentBanner = displayBanners[current];
    
    // Kiểm tra xem link có phải là link sự kiện không
    const isEventLink = currentBanner?.media_detail_link?.startsWith("/event/");
    const eventId = isEventLink ? currentBanner.media_detail_link.replace("/event/", "") : null;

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
                
                {/* Sử dụng Link nếu là link sự kiện, dùng <a> nếu là link ngoài */}
                {isEventLink && eventId ? (
                    <Link to={`/event/${eventId}`} className="block absolute inset-0 z-10">
                        <img
                            src={currentBanner?.media_image_url || fallbackImageUrl}
                            alt={currentBanner?.media_title || "Banner"}
                            loading="lazy"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = fallbackImageUrl;
                            }}
                            className={`w-full h-full ${objectFitClass} object-center`}
                        />
                    </Link>
                ) : currentBanner?.media_detail_link ? (
                    <a
                        href={currentBanner.media_detail_link}
                        target="_blank"
                    rel="noreferrer"
                        className="block absolute inset-0 z-10"
                >
                    <img
                        src={currentBanner?.media_image_url || fallbackImageUrl}
                        alt={currentBanner?.media_title || "Banner"}
                        loading="lazy"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = fallbackImageUrl;
                        }}
                            className={`w-full h-full ${objectFitClass} object-center`}
                    />
                </a>
                ) : (
                    <div className="absolute inset-0 z-10">
                        <img
                            src={currentBanner?.media_image_url || fallbackImageUrl}
                            alt={currentBanner?.media_title || "Banner"}
                            loading="lazy"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = fallbackImageUrl;
                            }}
                            className={`w-full h-full ${objectFitClass} object-center`}
                        />
                    </div>
                )}

            </div>

            {/* Các nút điều hướng */}
            {displayBanners.length > 1 && (
                <>
                    <div className="absolute inset-0 z-20 flex items-center justify-between px-2 pointer-events-none">
                        <button
                            onClick={() =>
                                setCurrent((idx) => (idx - 1 + displayBanners.length) % displayBanners.length)
                            }
                            className="pointer-events-auto size-8 md:size-10 rounded-full bg-black/30 hover:bg-black/40 text-white grid place-items-center"
                        >
                            ❮
                        </button>

                        <button
                            onClick={() => setCurrent((idx) => (idx + 1) % displayBanners.length)}
                            className="pointer-events-auto size-8 md:size-10 rounded-full bg-black/30 hover:bg-black/40 text-white grid place-items-center"
                        >
                            ❯
                        </button>
                    </div>

                    {/* Dấu chấm */}
                    <div className="absolute bottom-2 left-0 right-0 z-20 flex justify-center gap-2 pointer-events-none">
                        {displayBanners.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setCurrent(i)}
                                className={`pointer-events-auto w-3 h-3 rounded-full ${
                                    i === current ? "bg-white" : "bg-white/50"
                                }`}
                            />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
