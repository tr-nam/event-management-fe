import React, { useEffect, useState } from "react";
import QRScanner from "../../common/QRScanner";
import { checkinVolunteer } from "@/api/Volunteers/checkin";

const CheckIn = () => {
    const [scanResult, setScanResult] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [checkinStatus, setCheckinStatus] = useState(null);

    useEffect(() => {
        const CheckIn = async () => {
            setLoading(true);
            try {
                const response = await checkinVolunteer({
                    qr_token: scanResult.text,
                });
                setCheckinStatus(response.data);
                console.log("✅ Check-in thành công:", response.data);
            } catch (err) {
                console.error("❌ Lỗi khi check-in:", err.message || err);
                setError("Đã xảy ra lỗi khi check-in. Vui lòng thử lại.");
            } finally {
                setLoading(false);
            }
        }
        if (scanResult) {
            console.log("✅ Quét thành công:", scanResult);
            CheckIn();
        }
    }, [scanResult]);


    const handleScan = (text, format) => {
        const newResult = {
            text,
            format,
            time: new Date().toLocaleTimeString("vi-VN"),
        };
        setScanResult(newResult);
        setError("");
    };

    const handleError = (err) => {
        console.error("❌ Lỗi:", err);
        setError(err.message || "Đã xảy ra lỗi khi quét mã.");
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4 py-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-4 text-center">
                📸 Quét mã QR để Check-in
            </h1>

            <QRScanner onScan={handleScan} onError={handleError} />

            {/* Kết quả quét */}
            {scanResult && (
                <div className="mt-6 w-full max-w-md bg-white shadow-md rounded-lg p-4 border border-gray-200">
                    <h2 className="text-lg font-semibold text-green-600 mb-2">✅ Kết quả quét</h2>
                    <p className="text-sm text-gray-700">
                        <strong>Loại:</strong> {scanResult.format}
                    </p>
                    <p className="text-sm text-gray-700 mt-1 break-words">
                        <strong>Nội dung:</strong> {scanResult.text}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                        ⏰ Thời gian: {scanResult.time}
                    </p>
                </div>
            )}
            {/* Hiển thị trạng thái check-in */}
            {loading && (
                <div className="mt-4 text-blue-600 bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                    ⏳ Đang xử lý check-in...
                </div>)}
            {checkinStatus && (
                <div className="mt-4 text-green-600 bg-green-50 border border-green-200 rounded-lg p-3 text-sm">
                    🎉 Check-in thành công! Chào mừng bạn, {checkinStatus.name}!
                </div>
            )}

            {/* Hiển thị lỗi */}
            {error && (
                <div className="mt-4 text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 text-sm">
                    ⚠️ {error}
                </div>
            )}
        </div>
    );
};

export default CheckIn;
