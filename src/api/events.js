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