import API from "./axios";
import api from "js-cookie";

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
        include_ended = 'true', // Mặc định bao gồm cả sự kiện đã kết thúc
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
            include_ended,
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

/**
 * Lấy danh sách phiên sự kiện theo ID sự kiện
 * @param {string|number} eventId - ID của sự kiện
 * @returns {Promise<Array>} Mảng các phiên sự kiện
 */
export async function fetchEventSessions(eventId) {
    if (!eventId) throw new Error("eventId là bắt buộc");
    
    try {
        const response = await API.get(`/event-sessions/by-event/${eventId}`);
        const data = response.data?.data ?? response.data;
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('Lỗi khi lấy danh sách phiên sự kiện:', error);
        throw error;
    }
}

/**
 * Đăng ký tham gia các phiên sự kiện cụ thể
 * @param {Array} sessionIds - Danh sách ID các phiên muốn đăng ký
 * @param {number} eventId - ID sự kiện
 * @returns {Promise<Object>} Kết quả đăng ký
 */
export async function registerEventSessions(sessionIds, eventId) {
    if (!sessionIds || !Array.isArray(sessionIds) || sessionIds.length === 0) {
        throw new Error("Danh sách phiên sự kiện là bắt buộc");
    }

    if (!eventId) {
        throw new Error("ID sự kiện là bắt buộc");
    }

    try {
        // Lấy thông tin user hiện tại từ token
        const userResponse = await API.get('/user');
        const userId = userResponse.data?.user_id || userResponse.data?.id;

        if (!userId) {
            throw new Error("Không thể lấy thông tin người dùng");
        }

        // Gọi API đăng ký với event_id và session_ids
        const response = await API.post('/registrations/register-session', {
            event_id: eventId,
            user_id: userId,
            session_ids: sessionIds
        });
        
        return {
            success: true,
            message: `Đăng ký thành công ${sessionIds.length} phiên sự kiện`,
            data: response.data
        };
    } catch (error) {
        console.error('Lỗi khi đăng ký phiên sự kiện:', error);
        throw error;
    }
}

/**
 * Lấy thông tin đăng ký của user cho một event
 * @param {string|number} eventId - ID sự kiện
 * @returns {Promise<Object>} Thông tin đăng ký
 */
export async function fetchUserEventRegistration(eventId) {
    if (!eventId) {
        throw new Error("eventId là bắt buộc");
    }
    
    try {
        const response = await API.get(`/registrations/user-event/${eventId}`);
        return response.data;
    } catch (error) {
        console.error('Lỗi khi lấy thông tin đăng ký:', error);
        throw error;
    }
}

/**
 * Hủy đăng ký tham gia một phiên sự kiện
 * @param {string|number} registrationId - ID đăng ký cần hủy
 * @returns {Promise<Object>} Kết quả hủy đăng ký
 */
export async function cancelEventRegistration(registrationId) {
    if (!registrationId) {
        throw new Error("registrationId là bắt buộc");
    }
    
    try {
        const response = await API.delete(`/event-registrations/${registrationId}`);
        return response.data;
    } catch (error) {
        console.error('Lỗi khi hủy đăng ký:', error);
        throw error;
    }
}

/**
 * Check-in tham gia phiên sự kiện
 * @param {string|number} sessionId - ID phiên sự kiện
 * @returns {Promise<Object>} Kết quả check-in
 */
export async function checkInEventSession(sessionId) {
    if (!sessionId) {
        throw new Error("sessionId là bắt buộc");
    }
    
    try {
        const response = await API.post(`/event-sessions/${sessionId}/check-in`);
        return response.data;
    } catch (error) {
        console.error('Lỗi khi check-in:', error);
        throw error;
    }
}

/**
 * Lấy danh sách đăng ký của người dùng hiện tại
 * @param {Object} params - Tham số lọc (page, per_page, event_id, status)
 * @returns {Promise<Object>} Danh sách đăng ký với phân trang
 */
export async function fetchUserRegistrations(params = {}) {
    const {
        page = 1,
        per_page = 10,
        event_id,
        status
    } = params;
    
    try {
        const response = await API.get('/user/event-registrations', {
            params: {
                page,
                per_page,
                event_id,
                status
            }
        });
        
        const data = response.data?.data ?? response.data;
        const meta = response.data?.meta ?? {};
        
        return {
            items: Array.isArray(data) ? data : [],
            pagination: {
                total: meta.total || 0,
                per_page: meta.per_page || per_page,
                current_page: meta.current_page || page,
                last_page: meta.last_page || 1,
            }
        };
    } catch (error) {
        console.error('Lỗi khi lấy danh sách đăng ký:', error);
        throw error;
    }
}

/**
 * Lấy thông tin chi tiết sự kiện kèm danh sách phiên
 * @param {string|number} eventId - ID sự kiện
 * @returns {Promise<Object>} Thông tin sự kiện và danh sách phiên
 */
export async function fetchEventDetailWithSessions(eventId) {
    if (!eventId) throw new Error("eventId là bắt buộc");
    
    try {
        // Gọi song song để lấy thông tin sự kiện và danh sách phiên
        const [eventResponse, sessionsResponse] = await Promise.all([
            API.get(`/events/${eventId}`),
            API.get(`/events/${eventId}/sessions`)
        ]);
        
        const eventData = eventResponse.data?.data ?? eventResponse.data;
        const sessionsData = sessionsResponse.data?.data ?? sessionsResponse.data;
        
        return {
            ...eventData,
            sessions: Array.isArray(sessionsData) ? sessionsData : []
        };
    } catch (error) {
        console.error('Lỗi khi lấy thông tin chi tiết sự kiện:', error);
        throw error;
    }
}

/**
 * Xử lý checkout bằng QR token
 * @param {string} qrToken - QR token từ mã QR checkout
 * @returns {Promise<Object>} Kết quả checkout
 */
export async function processCheckOut(qrToken) {
    if (!qrToken) throw new Error("qrToken là bắt buộc");
    
    try {
        const response = await API.post('/check-out', {
            qr_token: qrToken
        });
        
        return response.data;
    } catch (error) {
        console.error('Lỗi khi checkout:', error);
        throw error;
    }
}




export async function searchEvents(keyword, options = {}) {
    const {
        page = 1,
        per_page = 6,
        order_by = 'event_start_time',
        order_dir = 'desc',
    } = options;

    try {
        const res = await API.get('/events', {
            params: {
                keyword,
                page,
                per_page,
                order_by,
                order_dir,
            },
        });

        // Nếu backend trả về đúng format chuẩn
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
        }

        // Fallback nếu không đúng format
        const items = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        return { items, pagination: { total: items.length, per_page, current_page: page, last_page: 1 } };

    } catch (error) {
        console.error('Lỗi khi tìm kiếm sự kiện:', error);
        throw error;
    }
}

/**
 * Cập nhật thông tin sự kiện
 */
export async function updateEvent(id, eventData) {
    if (!id) throw new Error("Thiếu ID sự kiện");

    const token = localStorage.getItem("authToken");
    if (!token) throw new Error("Token đăng nhập không tồn tại");

    const formData = new FormData();

    // Thông tin cơ bản
    formData.append("event_code", eventData.code || "");
    formData.append("event_title", eventData.title || "");
    formData.append("event_type", eventData.type || "");
    formData.append("event_max_participants", eventData.max || 0);
    formData.append("event_description", eventData.description || "");
    formData.append("event_location", eventData.location || "");
    formData.append("points_id", eventData.points_id || "");
    formData.append("semester_id", eventData.semesterId || "");

    // Thời gian: Tạo định dạng 'YYYY-MM-DD HH:MM:SS'
    if (eventData.startTime) formData.append("event_start_time", eventData.startTime.replace("T", " ") + ":00");
    if (eventData.endTime) formData.append("event_end_time", eventData.endTime.replace("T", " ") + ":00");

    // Faculty IDs: gửi dạng mảng
    if (Array.isArray(eventData.faculty_ids)) {
        eventData.faculty_ids.forEach(id => formData.append("faculty_ids[]", id));
    }

    // Ảnh bìa
    if (eventData.coverFile) {
        formData.append("event_cover_image", eventData.coverFile);
    } else if (eventData.coverURL) {
        formData.append("event_cover_image_url", eventData.coverURL);
    }

    try {
        const response = await API.post(
            `/events/${id}?_method=PUT`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            }
        );
        return response.data;
    } catch (error) {
        console.error("Lỗi khi cập nhật sự kiện:", error.response?.data || error);
        throw error;
    }
}

//tim kiem event trong admin
async function searchEvent(keyword){
    try{
        const res = await api.get(`/event/search?q=${encodeURIComponent(keyword)}`);
        return res.data;
    }catch (err){
        if(err.response) return err.response.data;
        return { success: false, message:"Không thể tìm kiếm sự kiện!"}
    }
}