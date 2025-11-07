import React, { useState, useEffect } from "react";
import { Calendar, MapPin, Ticket, QrCode, LogOut, X, CheckCircle } from "lucide-react";
import QRCode from 'react-qr-code';
import QRScanner from "../../common/QRScanner";
import { processCheckOut } from "../../../api/events";

const EventCard = ({ event, onAction, disableActions = false, statusLabel }) => {
    const [showQR, setShowQR] = useState(false);
    const [showCheckoutScanner, setShowCheckoutScanner] = useState(false);
    const [checkoutError, setCheckoutError] = useState("");
    const [checkoutSuccess, setCheckoutSuccess] = useState(false);
    const [showCameraPermissionPrompt, setShowCameraPermissionPrompt] = useState(false);

    // Ngăn cuộn trang khi modal hiển thị
    useEffect(() => {
        if (showQR || showCheckoutScanner || showCameraPermissionPrompt) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [showQR, showCheckoutScanner, showCameraPermissionPrompt]);

    // Cleanup camera khi modal checkout đóng
    useEffect(() => {
        if (!showCheckoutScanner) {
            setTimeout(() => {
                if (window.stopQRScanner) {
                    window.stopQRScanner();
                }
            }, 100);
        }
    }, [showCheckoutScanner]);

    // Cleanup camera khi component unmount
    useEffect(() => {
        return () => {
            if (window.stopQRScanner) {
                window.stopQRScanner();
            }
        };
    }, []);

    const {
        title = "Chưa có tiêu đề",
        dateTime = "Chưa có thời gian",
        location = "Chưa có địa điểm",
        image,
        status = "Pending",
        sessionTitle = "Chưa có phiên",
        ticketCode,
        registeredSessions = [],
        description,
        qrToken,
        qrCode,
        qr_code
    } = event || {};

    const hasImage = Boolean(image);

    const baseBtn = "flex items-center rounded-lg font-medium hover:opacity-95 px-3 py-1.5 text-xs md:px-4 md:py-2 md:text-sm transition-colors";
    const grayBtn = "bg-gray-100 text-gray-700 hover:bg-gray-200";
    const grayBtnActive = "bg-gray-200 text-gray-700 hover:bg-gray-300";

    const hasCheckinCode = Boolean(qr_code?.qr_token);

    const handleCheckoutScan = async (qrToken) => {
        try {
            setCheckoutError("");
            const response = await processCheckOut(qrToken);

            if (response?.success) {
                setCheckoutSuccess(true);
                setShowCheckoutScanner(false);
                onAction?.(event, 'checkout-success');

                setTimeout(() => {
                    setCheckoutSuccess(false);
                }, 2000);
            } else {
                setCheckoutError(response?.message || 'Checkout không thành công');
            }
        } catch (error) {
            setCheckoutError(error.response?.data?.message || error.message || 'Có lỗi xảy ra khi checkout');
        }
    };

    const handleCheckoutError = (error) => {
        setCheckoutError(error.message || 'Lỗi khi quét mã QR');
    };

    const handleCloseCheckoutScanner = () => {
        if (window.stopQRScanner) {
            window.stopQRScanner();
        }
        setShowCheckoutScanner(false);
        setCheckoutError("");
    };

    const renderDisabledStatusBtn = () => {
        const classes = `${baseBtn} ${grayBtn} cursor-not-allowed opacity-90`;
        let icon = null;
        if (status === 'CheckOut') icon = <CheckCircle className="w-4 h-4 mr-2" />;
        else if (status === 'CheckIn') icon = <LogOut className="w-4 h-4 mr-2" />;
        else icon = <X className="w-4 h-4 mr-2" />;
        return (
            <div className={classes}>
                {icon}
                {statusLabel || 'Trạng thái'}
            </div>
        );
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden md:h-72">
            {/* Mobile Layout - stacked like reference */}
            <div className="block md:hidden h-full">
                {hasImage && (
                    <div className="w-full h-56 bg-cover bg-center bg-gray-200" style={{ backgroundImage: `url(${image})` }} />
                )}
                <div className="p-4">
                    <h4 className="font-bold text-lg mb-2 text-gray-900">{title}</h4>
                    <div className="flex items-center text-sm text-gray-600 mb-1">
                        <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                        <span className="line-clamp-1">{dateTime}</span>
                    </div>
                    <div className="flex items-start text-sm text-gray-600 mb-2">
                        <MapPin className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{location}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-700 mb-4">
                        <Ticket className="w-4 h-4 mr-2 text-gray-500" />
                        <span className="uppercase line-clamp-1">ĐĂNG KÝ {sessionTitle}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        {disableActions ? (
                            renderDisabledStatusBtn()
                        ) : (
                            <>
                                {status === 'Pending' && hasCheckinCode && (
                                    <button onClick={() => setShowQR(!showQR)} className={`${baseBtn} ${grayBtnActive}`}>
                                        <QrCode className="w-4 h-4 mr-2" />
                                        {showQR ? 'Ẩn QR' : 'Check in'}
                                    </button>
                                )}
                                {status === 'CheckIn' && hasCheckinCode && (
                                    <button onClick={() => setShowCameraPermissionPrompt(true)} className={`${baseBtn} ${grayBtnActive}`}>
                                        <LogOut className="w-4 h-4 mr-2" />Check out
                                    </button>
                                )}
                                {status === 'CheckOut' && (
                                    <div className={`${baseBtn} ${grayBtn}`}>
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        Đã điểm danh
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Desktop Layout */}
            <div className="hidden md:flex h-72">
                <div className="flex-1 p-6 flex flex-col justify-between">
                    <h4 className="font-bold text-xl mb-3 text-gray-900 uppercase line-clamp-2">{title}</h4>
                    <div className="flex items-center text-sm text-gray-600 mb-1">
                        <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                        {dateTime}
                    </div>
                    <div className="flex items-start text-sm text-gray-600 mb-1">
                        <MapPin className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{location}</span>
                    </div>
                    {description && (
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{description}</p>
                    )}
                    <div className="flex items-center text-sm text-gray-600 mb-4">
                        <Ticket className="w-4 h-4 mr-2 text-gray-500" />
                        <span className="uppercase line-clamp-1">ĐĂNG KÝ {sessionTitle}</span>
                    </div>

                    <div className="flex gap-2">
                        {disableActions ? (
                            renderDisabledStatusBtn()
                        ) : (
                            <>
                                {status === 'Pending' && hasCheckinCode && (
                                    <button onClick={() => setShowQR(!showQR)} className={`${baseBtn} ${grayBtnActive}`}>
                                        <QrCode className="w-4 h-4 mr-2" />
                                        {showQR ? 'Ẩn QR' : 'Check in'}
                                    </button>
                                )}
                                {status === 'CheckIn' && hasCheckinCode && (
                                    <button onClick={() => setShowCameraPermissionPrompt(true)} className={`${baseBtn} ${grayBtnActive}`}>
                                        <LogOut className="w-4 h-4 mr-2" />
                                        Check out
                                    </button>
                                )}
                                {status === 'CheckOut' && (
                                    <div className={`${baseBtn} ${grayBtn}`}>
                                        <CheckCircle className="w-4 h-4 mr-2" />
                                        Đã điểm danh
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {hasImage && (
                    <div className="w-80 relative">
                        <div className="h-full bg-cover bg-center bg-gray-200" style={{ backgroundImage: `url(${image})` }} />
                    </div>
                )}
            </div>

            {showQR && qr_code?.qr_token && (
                <div className="fixed inset-0 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4" style={{ overflow: 'hidden' }} onClick={(e) => { if (e.target === e.currentTarget) { setShowQR(false); } }}>
                    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
                        <div className="text-center mb-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">Mã QR điểm danh</h3>
                        </div>
                        <div className="text-center mb-6">
                            <div className="w-48 h-48 mx-auto bg-white rounded p-4">
                                <QRCode value={qr_code.qr_token} size={192} style={{ height: "auto", maxWidth: "100%", width: "100%" }} />
                            </div>
                            <p className="text-sm text-gray-600 mt-2">{sessionTitle}</p>
                        </div>
                        <div className="text-center">
                            <button onClick={() => setShowQR(false)} className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 px-6 rounded-lg transition-colors">Đóng</button>
                        </div>
                    </div>
                </div>
            )}

            {showCheckoutScanner && (
                <div className="fixed inset-0 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4" style={{ overflow: 'hidden' }} onClick={(e) => { if (e.target === e.currentTarget) { handleCloseCheckoutScanner(); } }}>
                    <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
                        <div className="text-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">Quét mã QR Check-out</h3>
                            <p className="text-sm text-gray-600">{sessionTitle}</p>
                        </div>
                        <div className="mb-4">
                            <QRScanner onScan={handleCheckoutScan} onError={handleCheckoutError} />
                        </div>
                        {checkoutError && (
                            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                                <strong className="font-bold">Lỗi:</strong>
                                <span className="block sm:inline"> {checkoutError}</span>
                            </div>
                        )}
                        <button onClick={handleCloseCheckoutScanner} className="w-full bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors">Đóng</button>
                    </div>
                </div>
            )}

            {showCameraPermissionPrompt && (
                <div className="fixed inset-0 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4" style={{ overflow: 'hidden' }} onClick={(e) => { if (e.target === e.currentTarget) { setShowCameraPermissionPrompt(false); } }}>
                    <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Mở camera để quét mã QR?</h3>
                        <p className="text-sm text-gray-600 mb-6">Ứng dụng cần quyền truy cập camera để quét mã QR checkout.</p>
                        <div className="flex justify-center space-x-4">
                            <button onClick={() => { setShowCameraPermissionPrompt(false); setShowCheckoutScanner(true); }} className="bg-blue-600 text-white py-2 px-5 rounded-lg hover:bg-blue-700 transition-colors flex-1">Đồng ý</button>
                            <button onClick={() => setShowCameraPermissionPrompt(false)} className="bg-gray-200 text-gray-800 py-2 px-5 rounded-lg hover:bg-gray-300 transition-colors flex-1">Hủy</button>
                        </div>
                    </div>
                </div>
            )}

            {checkoutSuccess && (
                <div className="fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center z-50">
                    <CheckCircle className="w-5 h-5 mr-2" />
                    <span>Check-out thành công!</span>
                </div>
            )}
        </div>
    );
};

export default EventCard;
