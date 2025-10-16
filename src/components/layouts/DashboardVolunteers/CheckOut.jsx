import React from "react";
import QRGenerator from "../../common/QRGenerator";

const CheckOut = () => {
    // ✅ Dữ liệu muốn tạo mã QR — ví dụ: link hoặc mã định danh
    const qrValue = "https://example.com/checkout?user=volunteer123";

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
            <h1 className="text-2xl font-bold mb-4">📦 Mã QR Check-out</h1>
            {/* ✅ Hiển thị mã QR bằng QRGenerator */}
            <QRGenerator
                value={qrValue}
                size={220}
                label="Quét mã này để Check-out"
            />
        </div>
    );
};

export default CheckOut;
