import React, { useState, useEffect } from "react";
import { Calendar, MapPin, Ticket, QrCode, LogOut, CheckCircle } from "lucide-react";
import QRCode from 'react-qr-code';

const EventCard = ({ event, onAction }) => {
    const [showQR, setShowQR] = useState(false);

    // Ngăn cuộn trang khi modal hiển thị
    useEffect(() => {
        document.body.style.overflow = showQR ? "hidden" : "unset";
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [showQR]);

    const {
        title = "Chưa có tiêu đề",
        dateTime = "Chưa có thời gian",
        location = "Chưa có địa điểm",
        image,
        status = "Pending",
        sessionTitle = "Chưa có phiên",
        description,
        qr_code, // nhận từ API (đã có qr_token UUID)
    } = event || {};

    const hasImage = Boolean(image);
    const hasCheckinCode = Boolean(qr_code?.qr_token);

    // Log token ra console để kiểm tra
    useEffect(() => {
        if (qr_code?.qr_token) {
            console.log("🎟 QR token từ API:", qr_code.qr_token);
        }
    }, [qr_code]);

    // Button styles
    const baseBtn = "flex items-center rounded-lg font-medium hover:opacity-95 px-3 py-1.5 text-xs md:px-4 md:py-2 md:text-sm transition-colors";
    const grayBtn = "bg-gray-100 text-gray-700 hover:bg-gray-200";
    const grayBtnActive = "bg-gray-200 text-gray-700 hover:bg-gray-300";

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden md:h-72">
            {/* Mobile layout */}
            <div className="block md:hidden h-full">
                {hasImage && (
                    <div
                        className="w-full h-56 bg-cover bg-center bg-gray-200"
                        style={{ backgroundImage: `url(${image})` }}
                    />
                )}
                <div className="p-4">
                    <h4 className="font-bold text-lg mb-2 text-gray-900">{title}</h4>

                    <div className="flex items-center text-sm text-gray-600 mb-1">
                        <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                        <span>{dateTime}</span>
                    </div>

                    <div className="flex items-start text-sm text-gray-600 mb-2">
                        <MapPin className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0 mt-0.5" />
                        <span>{location}</span>
                    </div>

                    <div className="flex items-center text-sm text-gray-700 mb-4">
                        <Ticket className="w-4 h-4 mr-2 text-gray-500" />
                        <span className="uppercase">ĐĂNG KÝ {sessionTitle}</span>
                    </div>

                    {/* QR hiển thị nhỏ */}
                    {hasCheckinCode && (
                        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                            <div className="text-xs text-gray-600 mb-2 text-center">Mã QR điểm danh</div>
                            <div className="flex justify-center">
                                <div className="w-24 h-24 bg-white rounded border flex items-center justify-center">
                                    <QRCode
                                        value={qr_code.qr_token}
                                        size={96}
                                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                    />
                                </div>
                            </div>
                            {qr_code.valid_to && (
                                <div className="text-xs text-gray-500 text-center mt-2">
                                    Hiệu lực đến: {new Date(qr_code.valid_to).toLocaleString("vi-VN")}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Nút hành động */}
                    <div className="flex items-center justify-between">
                        {status === "Pending" && hasCheckinCode && (
                            <button
                                onClick={() => setShowQR(!showQR)}
                                className={`${baseBtn} ${grayBtnActive}`}
                            >
                                <QrCode className="w-4 h-4 mr-2" />
                                {showQR ? "Ẩn QR" : "Check in"}
                            </button>
                        )}

                        {status === "CheckIn" && (
                            <button
                                onClick={() => onAction?.(event, "checkout")}
                                className={`${baseBtn} ${grayBtnActive}`}
                            >
                                <LogOut className="w-4 h-4 mr-2" />
                                Check out
                            </button>
                        )}

                        {status === "CheckOut" && (
                            <div className={`${baseBtn} ${grayBtn}`}>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Đã điểm danh
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Desktop layout */}
            <div className="hidden md:flex h-72">
                <div className="flex-1 p-6 flex flex-col justify-between">
                    <h4 className="font-bold text-xl mb-3 text-gray-900 uppercase line-clamp-2">{title}</h4>

                    <div className="flex items-center text-sm text-gray-600 mb-1">
                        <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                        {dateTime}
                    </div>

                    <div className="flex items-start text-sm text-gray-600 mb-1">
                        <MapPin className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0 mt-0.5" />
                        <span>{location}</span>
                    </div>

                    {description && (
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{description}</p>
                    )}

                    <div className="flex items-center text-sm text-gray-600 mb-4">
                        <Ticket className="w-4 h-4 mr-2 text-gray-500" />
                        <span className="uppercase">ĐĂNG KÝ {sessionTitle}</span>
                    </div>

                    <div className="flex gap-2">
                        {status === "Pending" && hasCheckinCode && (
                            <button
                                onClick={() => setShowQR(!showQR)}
                                className={`${baseBtn} ${grayBtnActive}`}
                            >
                                <QrCode className="w-4 h-4 mr-2" />
                                {showQR ? "Ẩn QR" : "Check in"}
                            </button>
                        )}
                        {status === "CheckIn" && (
                            <button
                                onClick={() => onAction?.(event, "checkout")}
                                className={`${baseBtn} ${grayBtnActive}`}
                            >
                                <LogOut className="w-4 h-4 mr-2" />
                                Check out
                            </button>
                        )}
                        {status === "CheckOut" && (
                            <div className={`${baseBtn} ${grayBtn}`}>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Đã điểm danh
                            </div>
                        )}
                    </div>
                </div>

                {hasImage && (
                    <div className="w-80 relative">
                        <div
                            className="h-full bg-cover bg-center bg-gray-200"
                            style={{ backgroundImage: `url(${image})` }}
                        />
                    </div>
                )}
            </div>

            {/* Modal hiển thị QR code lớn */}
            {showQR && hasCheckinCode && (
                <div
                    className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setShowQR(false);
                    }}
                >
                    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
                        <div className="text-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">Mã QR điểm danh</h3>
                            <p className="text-sm text-gray-600">{sessionTitle}</p>
                        </div>

                        <div className="text-center mb-6">
                            <div className="w-48 h-48 mx-auto bg-white rounded p-4 border">
                                <QRCode
                                    value={qr_code.qr_token}
                                    size={192}
                                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                />
                            </div>
                        </div>

                        <div className="text-center">
                            <button
                                onClick={() => setShowQR(false)}
                                className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 px-6 rounded-lg transition-colors"
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EventCard;
