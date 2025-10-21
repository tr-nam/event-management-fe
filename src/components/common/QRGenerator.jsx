import React from "react";
import { QRCodeCanvas } from "qrcode.react";

const QRGenerator = ({ value = "", size = 200, label = "" }) => {
    if (!value) {
        return (
            <div className="text-gray-500 text-center italic">
                ⚠️ Không có dữ liệu để tạo QR
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl shadow-md">
            <QRCodeCanvas
                value={value}
                size={size}
                bgColor="#FFFFFF"
                fgColor="#000000"
                level="Q"
                includeMargin={true}
            />
            {label && (
                <p className="mt-3 text-sm text-gray-700 font-medium break-all">
                    {label}
                </p>
            )}
        </div>
    );
};

export default QRGenerator;
