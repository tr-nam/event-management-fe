import React from "react";
import { Calendar, MapPin, Ticket, QrCode, LogOut, User, FileText } from "lucide-react";

const EventCard = ({ event, onAction }) => {
  const {
    title = "Chưa có tiêu đề",
    dateTime = "Chưa có thời gian",
    location = "Chưa có địa điểm",
    image,
    status = "Pending",
    sessionTitle = "Chưa có phiên",
    ticketCode, // Mã điểm danh
    registeredSessions = [], // Danh sách sessions đã đăng ký
    description,
    qrToken, // QR token
    qrCode // QR code SVG
  } = event || {};

  const hasImage = Boolean(image);

  // Button styles by status
  const baseBtn = "flex items-center rounded-lg font-medium border hover:opacity-95 px-3 py-1.5 text-xs md:px-4 md:py-2 md:text-sm";
  const grayBtn = "bg-gray-100 text-gray-700 border-gray-300";
  const greenBtn = "bg-green-100 text-green-700 border-green-300";
  const orangeBtn = "bg-orange-100 text-orange-700 border-orange-300";

  // Kiểm tra xem có mã điểm danh không
  const hasCheckinCode = Boolean(ticketCode);
  
  const checkInBtnCls = `${baseBtn} ${status === "CheckIn" ? greenBtn : grayBtn}`;
  const checkOutBtnCls = `${baseBtn} ${orangeBtn}`; // when visible, always highlight checkout

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden md:h-72">
      {/* Mobile Layout - stacked like reference */}
      <div className="block md:hidden h-full">
        {/* Image */}
        {hasImage && (
          <div className="w-full h-56 bg-cover bg-center bg-gray-200" style={{ backgroundImage: `url(${image})` }} />
        )}
        {/* Content */}
      <div className="p-4">

          {/* Title */}
          <h4 className="font-bold text-lg mb-2 text-gray-900">{title}</h4>

          {/* Date */}
          <div className="flex items-center text-sm text-gray-600 mb-1">
            <Calendar className="w-4 h-4 mr-2 text-gray-500" />
            <span className="line-clamp-1">{dateTime}</span>
          </div>

          {/* Location */}
          <div className="flex items-start text-sm text-gray-600 mb-2">
            <MapPin className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-2">{location}</span>
          </div>

          {/* Registration Link */}
          <div className="flex items-center text-sm text-gray-700 mb-4">
            <Ticket className="w-4 h-4 mr-2 text-gray-500" />
            <span className="uppercase line-clamp-1">ĐĂNG KÝ {sessionTitle}</span>
          </div>

          {/* QR Code */}
          {qrCode && (
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="text-xs text-gray-600 mb-2 text-center">Mã QR điểm danh</div>
              <div className="flex justify-center">
                <div 
                  className="w-24 h-24 bg-white rounded border"
                  dangerouslySetInnerHTML={{ __html: qrCode }}
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between">
            {hasCheckinCode && (
              <button onClick={() => onAction?.(event, 'checkin')} className={checkInBtnCls}>
                <QrCode className="w-4 h-4 mr-2" />{status === 'CheckIn' ? 'Đã check-in' : 'Check in'}
              </button>
            )}
            {status === 'CheckIn' && hasCheckinCode && (
              <button onClick={() => onAction?.(event, 'checkout')} className={`${checkOutBtnCls} animate-shake`}>
                <LogOut className="w-4 h-4 mr-2" />Check out
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden md:flex h-72">
        {/* Left Side - Event Info */}
        <div className="flex-1 p-6 flex flex-col justify-between">
          {/* Title (allow 2 lines) */}
          <h4 className="font-bold text-xl mb-3 text-gray-900 uppercase line-clamp-2">{title}</h4>

          {/* Date */}
          <div className="flex items-center text-sm text-gray-600 mb-1">
            <Calendar className="w-4 h-4 mr-2 text-gray-500" />
            {dateTime}
          </div>

          {/* Location */}
          <div className="flex items-start text-sm text-gray-600 mb-1">
            <MapPin className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0 mt-0.5" />
            <span className="line-clamp-1">{location}</span>
          </div>

          {/* Description (max 2 lines) */}
          {description && (
            <p className="text-sm text-gray-600 mb-2 line-clamp-2">{description}</p>
          )}

          {/* Registration Link (1 line) */}
          <div className="flex items-center text-sm text-gray-600 mb-4">
            <Ticket className="w-4 h-4 mr-2 text-gray-500" />
            <span className="uppercase line-clamp-1">ĐĂNG KÝ {sessionTitle}</span>
          </div>

          {/* Actions */}
        <div className="flex gap-2">
            {hasCheckinCode && (
              <button
                onClick={() => onAction?.(event, 'checkin')}
                className={checkInBtnCls}
              >
                <QrCode className="w-4 h-4 mr-2" />
                {status === "CheckIn" ? "Đã check-in" : "Check in"}
              </button>
            )}
            {status === "CheckIn" && hasCheckinCode && (
          <button
                onClick={() => onAction?.(event, 'checkout')}
                className={`${checkOutBtnCls} animate-shake`}
          >
                <LogOut className="w-4 h-4 mr-2" />
                Check out
          </button>
            )}
        </div>
        </div>

        {/* Right Side - Poster (only if has image) */}
        {hasImage && (
          <div className="w-80 relative">
            <div className="h-full bg-cover bg-center bg-gray-200" style={{ backgroundImage: `url(${image})` }} />
          </div>
        )}
      </div>
    </div>
  );
};

export default EventCard;
