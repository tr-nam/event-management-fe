import API from "./axios";

/**
 * Lấy danh sách sự kiện nổi bật
 * @param {number} limit - số lượng sự kiện muốn lấy (mặc định 5)
 * @param {object} filters - bộ lọc tuỳ chọn: { keyword, event_type, event_organizer_id, faculty_id, start_from, start_to }
 * @returns {Promise<Array>} Mảng sự kiện (ưu tiên response.data.data, fallback response.data)
 */
export async function fetchFeaturedEvents(limit = 5, filters = {}) {
    const response = await API.get(`/events/featured`, { params: { limit, ...filters } });
    const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
    return list.slice(0, limit);
}

/**
 * Lấy chi tiết 1 sự kiện theo id
 * Yêu cầu backend trả về schema theo bảng events:
 *  - event_id, event_title, event_cover_image, event_start_time, event_end_time,
 *  - event_location, organizer_name (nếu có)
 * Hàm sẽ trả về response.data.data nếu tồn tại, ngược lại trả về response.data.
 */
export async function fetchEventDetail(eventId) {
    if (!eventId) throw new Error("eventId is required");
    const res = await API.get(`/events/${eventId}`);
    const data = res.data?.data ?? res.data;
    return data;
}

/**
 * Lấy tất cả sự kiện (đúng theo database) với phân trang + lọc cơ bản
 * Endpoint: GET /events
 * Query params hỗ trợ:
 *  - page, per_page: phân trang
 *  - keyword: tìm theo tiêu đề/mã sự kiện
 *  - event_type, event_organizer_id, faculty_id: lọc theo loại, đơn vị, khoa
 *  - start_from, start_to: lọc theo khoảng thời gian bắt đầu
 *  - order_by, order_dir: sắp xếp
 * Kết quả backend trả về dạng { success: true, data: [...], meta: { total, per_page, current_page, last_page } }
 * Hàm này sẽ chuẩn hoá trả ra { items, pagination }
 */
export async function fetchAllEvents(params = {}) {
    const {
        page = 1,
        per_page = 6,
        keyword,
        event_type,
        event_organizer_id,
        faculty_id,
        start_from,
        start_to,
        order_by = 'event_start_time',
        order_dir = 'desc',
    } = params;

    const res = await API.get('/events', {
        params: {
            page,
            per_page,
            keyword,
            event_type,
            event_organizer_id,
            faculty_id,
            start_from,
            start_to,
            order_by,
            order_dir,
        },
    });

    // Xử lý response từ backend mới
    if (res.data?.success) {
        const items = res.data.data || [];
        const meta = res.data.meta || {};
        
        const pagination = {
            total: meta.total || 0,
            per_page: meta.per_page || per_page,
            current_page: meta.current_page || page,
            last_page: meta.last_page || 1,
        };

        return { items, pagination };
    } else {
        // Fallback nếu response không đúng format
        const raw = res.data?.data ?? res.data ?? [];
        const meta = res.data?.meta ?? {};

        const items = (Array.isArray(raw) ? raw : []).map((e) => ({
            event_id: e.event_id ?? e.id,
            event_code: e.event_code,
            event_title: e.event_title ?? e.title,
            event_description: e.event_description ?? e.description,
            event_start_time: e.event_start_time,
            event_end_time: e.event_end_time,
            event_location: e.event_location,
            event_max_participants: e.event_max_participants,
            event_type: e.event_type,
            event_organizer_id: e.event_organizer_id,
            faculty_id: e.faculty_id,
            event_cover_image: e.event_cover_image ?? e.image,
            organizer_name: e.organizer_name,
        }));

        const pagination = {
            total: meta.total ?? items.length,
            per_page: meta.per_page ?? per_page,
            current_page: meta.current_page ?? page,
            last_page: meta.last_page ?? 1,
        };

        return { items, pagination };
    }
    
}
export async function exportEventsToPDF(eventIds = []) {
    if (!Array.isArray(eventIds) || eventIds.length === 0)
        throw new Error("Cần chọn ít nhất 1 sự kiện để xuất PDF.");

    const res = await API.post(
        "/events/export-pdf",
        { event_ids: eventIds },
        { responseType: "blob" } // nhận file PDF dạng blob
    );

    // Tạo link tải PDF trực tiếp
    const blob = new Blob([res.data], { type: "application/pdf" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "danh-sach-su-kien.pdf";
    link.click();

    return blob;
}


