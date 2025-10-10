import React, { useState } from "react";
import QRScanner from "../../common/QRScanner";

const CheckIn = () => {
    const [scanResult, setScanResult] = useState(null);
    const [error, setError] = useState(null);

    const handleScan = (qrCode) => {
        setScanResult(qrCode);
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

            {/* ✅ Component QRScanner */}
            <QRScanner onScan={handleScan} onError={handleError} />

            {scanResult && (
                <p className="mt-4 text-green-600 font-semibold break-all">
                    ✅ Đã quét: {scanResult}
                </p>
            )}
            {error && <p className="mt-4 text-red-600">{error}</p>}
        </div>
    );
};

export default CheckIn;
