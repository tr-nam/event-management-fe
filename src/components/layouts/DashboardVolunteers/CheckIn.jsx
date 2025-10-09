import React, { useState, useEffect } from "react";
import { QrReader } from "react-qr-reader";

const CheckIn = () => {
    const [scanResult, setScanResult] = useState(null);
    const [error, setError] = useState(null);
    const [facingMode, setFacingMode] = useState("environment");

    // Tự nhận diện laptop / mobile
    useEffect(() => {
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        setFacingMode(isMobile ? "environment" : "user"); // laptop dùng "user"
    }, []);

    const handleScan = (result) => {
        if (result?.text) {
            setScanResult(result.text);

            fetch("/api/checkin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ qrCode: result.text }),
            })
                .then((res) => res.json())
                .then((data) => {
                    alert(`✅ Check-in thành công: ${data.name || result.text}`);
                })
                .catch((err) => {
                    console.error("Check-in error:", err);
                    alert("❌ Lỗi khi gửi check-in!");
                });
        }
    };

    const handleError = (err) => {
        console.error(err);
        setError(
            "Không thể truy cập camera. Vui lòng cấp quyền hoặc thử lại trên thiết bị khác."
        );
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
            <h1 className="text-2xl font-bold mb-4">📸 Quét mã QR Check-in</h1>

            <div className="w-full max-w-sm rounded-xl overflow-hidden shadow-lg bg-white">
                <QrReader
                    constraints={{ facingMode }}
                    onResult={(result, err) => {
                        if (result) handleScan(result);
                        if (err) console.info(err);
                    }}
                    onError={handleError}
                    style={{ width: "100%" }}
                />
            </div>

            {scanResult && (
                <p className="mt-4 text-green-600 font-semibold">
                    ✅ Đã quét: {scanResult}
                </p>
            )}
            {error && <p className="mt-4 text-red-600">{error}</p>}
        </div>
    );
};

export default CheckIn;
