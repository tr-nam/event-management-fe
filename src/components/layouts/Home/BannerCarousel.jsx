import { useEffect, useMemo, useRef, useState } from "react";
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

    return (
        <section className="relative w-full">
            <div className="relative w-full aspect-[16/9] md:aspect-[21/9] overflow-hidden rounded-xl md:rounded-2xl">
                <a
                    href={currentBanner?.media_detail_link || "#"}
                    target={currentBanner?.media_detail_link ? "_blank" : undefined}
                    rel="noreferrer"
                >
                    <img
                        src={currentBanner?.media_image_url || fallbackImageUrl}
                        alt={currentBanner?.media_title || "Banner"}
                        loading="lazy"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = fallbackImageUrl;
                        }}
                        className={`absolute inset-0 z-10 w-full h-full ${objectFitClass} object-center`}
                    />
                </a>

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
