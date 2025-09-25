import { useState } from "react";
import { getCsrfCookie, loginApi } from "@/api/Auth/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";

function Login() {
    const navigate = useNavigate();
    // State để quản lý form đăng nhập
    const [email, setEmail] = useState("admin@example.com");
    const [password, setPassword] = useState("123456");
    const [message, setMessage] = useState("");

    // Hàm xử lý đăng nhập
    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            // Lấy CSRF token trước
            await getCsrfCookie();
            console.log("CSRF cookie fetched successfully");

            // Gửi yêu cầu đăng nhập
            const response = await loginApi({ email, password });
            setMessage("Login successful: " + JSON.stringify(response.data));
        } catch (error) {
            console.error("Login error:", error);
            setMessage("Login failed: " + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div className="App flex flex-col items-center justify-center min-h-screen">
            <h1 className="text-3xl font-bold underline mb-6">Login Test</h1>
            <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
                <div>
                    <label htmlFor="email" className="block text-sm font-medium">
                        Email
                    </label>
                    <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="w-full"
                    />
                </div>
                <div>
                    <label htmlFor="password" className="block text-sm font-medium">
                        Password
                    </label>
                    <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full"
                    />
                </div>
                <Button type="submit" className="w-full">
                    Login
                </Button>
            </form>
        </div>
    );
}

export default Login;