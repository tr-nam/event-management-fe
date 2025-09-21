import { Link } from "react-router-dom"; // Giả sử bạn dùng react-router-dom
import { Button } from "@/components/ui/button"; // Sử dụng component Button từ thư viện UI của bạn

function NotFound() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
            <div className="text-center">
                <h1 className="text-9xl font-bold text-gray-800">404</h1>
                <h2 className="text-3xl font-semibold text-gray-600 mt-4">
                    Page Not Found
                </h2>
                <p className="text-gray-500 mt-2 mb-8">
                    Sorry, the page you are looking for does not exist.
                </p>
                <Link to="/">
                    <Button className="px-6 py-3 text-lg">
                        Back to Home
                    </Button>
                </Link>
            </div>
        </div>
    );
}

export default NotFound;