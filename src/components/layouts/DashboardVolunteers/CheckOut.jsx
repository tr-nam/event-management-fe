import React, { useEffect, useState } from "react";
import QRGenerator from "../../common/QRGenerator";
import { checkoutVolunteer } from "@/api/Volunteers/checkout";

const CheckOut = ({ sessionId }) => {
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
        <div className="flex flex-col items-center justify-center p-6">
            {loading ? (
                <div className="flex flex-col items-center justify-center gap-3 animate-fade-in">
                    <div className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-600 font-medium">Đang tải mã Check-out...</p>
                </div>
            ) : qrValue ? (
                <QRGenerator
                    value={qrValue}
                    size={220}
                    label="Quét mã này để Check-out"
                />
            ) : (
                <div className="text-red-500 font-medium">
                    Không thể tạo mã QR, vui lòng thử lại.
                </div>
            )}
        </div>
    );
};

export default CheckOut;
