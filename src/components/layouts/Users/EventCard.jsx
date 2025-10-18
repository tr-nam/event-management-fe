import React from "react";

const EventCard = ({ event, type, onAction }) => {
  const { title, dateTime, location, image, status } = event || {};
  let label = "Chi tiết";
  let btnCls = "bg-blue-600 text-white";

  if (type === "registered") {
    if (status === "CheckIn") label = "Check-in";
    else if (status === "CheckedIn") { label = "Checked-in"; btnCls = "bg-green-600 text-white"; }
    else if (status === "BuyTicket") { label = "Mua vé"; btnCls = "bg-yellow-500 text-gray-900"; }
  } else if (type === "attended") {
    label = "Đã tham gia";
    btnCls = "bg-gray-200 text-gray-700 cursor-default";
  }

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition">
      <div className="h-32 bg-gray-200 bg-cover bg-center" style={{ backgroundImage: `url(${image || "https://via.placeholder.com/300x150"})` }} />
      <div className="p-4">
        <h4 className="font-semibold text-base sm:text-lg mb-1 truncate text-gray-800">{title || "Tên sự kiện"}</h4>
        <p className="text-xs text-gray-500">📅 {dateTime || "Chưa có"}</p>
        <p className="text-xs text-gray-500 mb-3">📍 {location || "Chưa có"}</p>
        <div className="flex gap-2">
          <button
            onClick={() => onAction?.(event)}
            className={`flex-1 py-2 px-3 rounded text-xs font-medium ${btnCls} ${type !== "attended" ? "hover:opacity-95" : ""}`}
          >
            {label}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
