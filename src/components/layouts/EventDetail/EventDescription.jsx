/**
 * Component hiển thị mô tả chi tiết về sự kiện
 * @param {Object} event - Thông tin sự kiện
 * @param {string} event.title - Tiêu đề sự kiện
 * @param {string} event.description - Mô tả sự kiện
 */
export default function EventDescription({ event }) {
    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">
                    Về sự kiện
                </h3>
            </div>
            
            <div className="text-sm text-gray-600">
                <p className="font-bold text-gray-800 mb-3">{event.title}</p>
                <div className="leading-relaxed space-y-3">
                    {event.description && event.description !== 'Sự kiện do đơn vị tổ chức thực hiện.' ? (
                        <div className="prose prose-sm max-w-none">
                            {event.description.split('\n').map((paragraph, index) => (
                                paragraph.trim() && (
                                    <p key={index} className="mb-3 last:mb-0">
                                        {paragraph.trim()}
                                    </p>
                                )
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 italic">
                            Sự kiện do đơn vị tổ chức thực hiện.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
