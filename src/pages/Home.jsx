import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button"; // Giả sử bạn dùng Shadcn UI hoặc tương tự
import BannerCarousel from "@/components/home/BannerCarousel";
import FeaturedEventsCarousel from "@/components/home/FeaturedEventsCarousel";
import AllEvents from "@/components/home/AllEvents";

function Home() {
    return (
        <div className="min-h-screen bg-gray-100">
            {/* Banner theo database */}
            <div className="w-full px-4 md:px-6 py-4 md:py-6 max-w-7xl mx-auto">
                <BannerCarousel />
            </div>

            <div className="w-full px-4 md:px-6 py-4 md:py-6 max-w-7xl mx-auto">
                <FeaturedEventsCarousel />
            </div>

            {/* Tất cả sự kiện */}
            <div className="w-full px-4 md:px-6 py-4 md:py-6 max-w-7xl mx-auto">
                <AllEvents />
            </div>

        </div>
    );
}

export default Home;