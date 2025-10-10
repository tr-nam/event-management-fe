import React, { useState } from "react";
import QRScanner from "../../common/QRScanner";

const CheckIn = () => {
    const [lastScan, setLastScan] = useState(null);
    const [status, setStatus] = useState(null);

    const handleScan = (code) => {
        setLastScan(code);

        // 🔥 Gửi mã check-in lên server
        fetch(`/api/checkin`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code }),
        })
            .then((res) => res.json())
            .then((data) => {
                if (data.success) setStatus({ type: "success", message: "✅ Check-in thành công!" });
                else setStatus({ type: "error", message: "❌ Mã không hợp lệ!" });
            })
            .catch(() => {
                setStatus({ type: "error", message: "⚠️ Lỗi mạng khi gửi dữ liệu!" });
            });
    };

    const handleError = (msg) => {
        setStatus({ type: "error", message: msg });
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4 py-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                📸 Quét mã QR để Check-in
            </h1>

            <QRScanner onScan={handleScan} onError={handleError} />

            {status && (
                <div
                    className={`mt-6 px-6 py-3 rounded-lg text-lg font-semibold text-center ${status.type === "success"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                        }`}
                >
                    {status.message}
                </div>
            )}

            {lastScan && (
                <p className="mt-2 text-sm text-gray-600 break-all">
                    Mã: {lastScan}
                </p>
            )}
        </div>
    );
};

export default CheckIn;
