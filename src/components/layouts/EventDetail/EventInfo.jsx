import { Calendar, MapPin } from 'lucide-react';

/**
 * Component hiển thị thông tin thời gian và địa điểm sự kiện
 * @param {Object} event - Thông tin sự kiện
 * @param {string} event.date - Ngày sự kiện
 * @param {string} event.time - Thời gian sự kiện
 * @param {string} event.location - Địa điểm sự kiện
 */
export default function EventInfo({ event }) {
    return (
        <div className="space-y-4">
            {/* Thông tin thời gian */}
            <div className="flex items-center text-gray-600">
                <span className="w-8 h-8 mr-3 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-black" />
                </span>
                <div className="leading-tight">
                    <div className="font-medium">{event.date}</div>
                    {event.time ? (
                        <div className="text-sm">{event.time}</div>
                    ) : null}
                </div>
            </div>

            {/* Thông tin địa điểm */}
            <div className="flex items-center text-gray-600">
                <span className="w-8 h-8 mr-3 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-black" />
                </span>
                <div className="text-sm leading-relaxed">
                    {event.location}
                </div>
            </div>
        </div>
    );
}
