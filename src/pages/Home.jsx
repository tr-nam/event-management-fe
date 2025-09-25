import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button"; // Giả sử bạn dùng Shadcn UI hoặc tương tự

function Home() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
            <div className="text-center">
                <h1 className="text-5xl font-bold text-gray-800 mb-4">
                    Chào mừng đến với ứng dụng Quản lý Sự kiện
                </h1>
                <p className="text-lg text-gray-600 mb-8">
                    Đây là ứng dụng của bạn, nơi bạn có thể đăng nhập để khám phá các tính năng tuyệt vời. Hãy bắt đầu ngay!
                </p>
                <Link to="/login">
                    <Button className="px-6 py-3 text-lg">
                        Đăng nhập
                    </Button>
                </Link>
            </div>
        </div>
    );
}

export default Home;