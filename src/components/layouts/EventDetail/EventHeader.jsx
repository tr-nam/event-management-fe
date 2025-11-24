import { Building } from 'lucide-react';

/**
 * Component hiển thị thông tin đơn vị tổ chức
 * @param {Object} event - Thông tin sự kiện
 * @param {string} event.organizer - Tên người tổ chức
 */
export default function EventHeader({ event }) {
    return (
        <div className="flex items-center mt-4">
            <div className="w-8 h-8 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center mr-3">
                <Building className="w-4 h-4 text-black" />
            </div>
            <div>
                <p className="text-sm text-gray-700">Tổ chức bởi</p>
                <p className="text-sm font-semibold text-gray-900">{event.organizer}</p>
            </div>
        </div>
    );
}
