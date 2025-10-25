import React, { useEffect, useState } from "react";
import QRGenerator from "../../common/QRGenerator";
import { checkoutVolunteer } from "@/api/Volunteers/checkout";

const CheckOut = ({ sessionId = 1 }) => {
    const [qrValue, setQrValue] = useState("");
    const [loading, setLoading] = useState(true);

    const fetchQrData = async () => {
        setLoading(true);
        try {
            const response = await checkoutVolunteer(sessionId);

            const data = response.data;
            console.log("Response Data:", data);
            setQrValue(data.data.qr_token);
        } catch (error) {
            console.error("Lỗi khi lấy dữ liệu mã QR:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQrData();
    }, []);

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
