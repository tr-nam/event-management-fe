/**
 * Component hiển thị ảnh bìa sự kiện
 * @param {Object} event - Thông tin sự kiện
 * @param {string} event.image - URL ảnh bìa
 * @param {string} event.title - Tiêu đề sự kiện (cho alt text)
 */
export default function EventImage({ event }) {
    return (
        <div className="relative rounded-2xl overflow-hidden">
            {/* Ảnh bìa sự kiện */}
            <img
                src={event.image}
                alt={event.title}
                className="w-full h-auto object-contain"
            />
        </div>
    );
}
