import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button.jsx";
import { getEventSessionById, updateEventSessions } from "@/api/EventSes/eventsession.jsx";

export default function EditEventSession() {
    const { id: eventId, sessId } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        sess_name: "",
        sess_start_time: "",
        sess_end_time: "",
        sess_order: 1,
        sess_location: "",
        sess_description: "",
    });

    const [loading, setLoading] = useState(true);

    // --- MySQL DATETIME <-> datetime-local ---
    // Chuyển MySQL -> datetime-local (HTML input)
    const toLocalDatetime = (mysqlTime) => {
        if (!mysqlTime) return "";
        return mysqlTime.replace(" ", "T").slice(0, 16); // YYYY-MM-DDTHH:MM
    };

    // Chuyển datetime-local -> MySQL DATETIME
    const formatDatetime = (dt) => {
        if (!dt) return null;
        return dt.replace("T", " ") + ":00"; // YYYY-MM-DD HH:MM:00
    };

    // --- Fetch dữ liệu phiên ---
    useEffect(() => {
        const token = localStorage.getItem("authToken");
        if (!token) {
            toast.error("Vui lòng đăng nhập!");
            navigate("/login");
            return;
        }

        const fetchSession = async () => {
            try {
                const res = await getEventSessionById(sessId, token);
                const session = res?.data;
                if (!session) throw new Error("Session undefined!");

                setFormData({
                    sess_name: session.sess_name || "",
                    sess_start_time: toLocalDatetime(session.sess_start_time),
                    sess_end_time: toLocalDatetime(session.sess_end_time),
                    sess_order: session.sess_order || 1,
                    sess_location: session.sess_location || "",
                    sess_description: session.sess_description || "",
                });
            } catch (err) {
                console.error("Lỗi fetch session:", err);
                toast.error("Không thể tải dữ liệu phiên!");
                navigate(`/dashboard/events/view/${eventId}`);
            } finally {
                setLoading(false);
            }
        };

        fetchSession();
    }, [sessId, eventId, navigate]);

    // --- Xử lý thay đổi input ---
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    // --- Submit cập nhật ---
    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("authToken");
        if (!token) {
            toast.error("Vui lòng đăng nhập!");
            return;
        }

        // Kiểm tra end_time > start_time
        if (new Date(formData.sess_end_time) <= new Date(formData.sess_start_time)) {
            toast.error("Thời gian kết thúc phải lớn hơn thời gian bắt đầu!");
            return;
        }

        const payload = {
            sess_name: formData.sess_name,
            sess_start_time: formatDatetime(formData.sess_start_time),
            sess_end_time: formatDatetime(formData.sess_end_time),
            sess_order: Number(formData.sess_order) || 1,
            sess_location: formData.sess_location,
            sess_description: formData.sess_description,
            event_id: Number(eventId),
        };

        console.log("Payload gửi đi:", payload);

        try {
            await updateEventSessions(sessId, payload, token);
            toast.success("Cập nhật phiên thành công!");
            navigate(`/dashboard/events/view/${eventId}`);
        } catch (err) {
            console.error("Lỗi cập nhật session:", err);
            const msg = err.response?.data?.message || "Cập nhật thất bại!";
            toast.error(msg);

            if (err.response?.data?.errors) {
                console.table(err.response.data.errors);
            }
        }
    };

    if (loading) return <p className="mt-10 text-center">Đang tải dữ liệu...</p>;

    return (
        <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow mt-6">
            <h2 className="text-2xl font-semibold mb-6">Chỉnh sửa phiên</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label>Tên phiên *</label>
                    <input
                        type="text"
                        name="sess_name"
                        value={formData.sess_name}
                        onChange={handleChange}
                        className="w-full border px-3 py-2 rounded"
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label>Bắt đầu *</label>
                        <input
                            type="datetime-local"
                            name="sess_start_time"
                            value={formData.sess_start_time}
                            onChange={handleChange}
                            className="w-full border px-3 py-2 rounded"
                            required
                        />
                    </div>
                    <div>
                        <label>Kết thúc *</label>
                        <input
                            type="datetime-local"
                            name="sess_end_time"
                            value={formData.sess_end_time}
                            onChange={handleChange}
                            className="w-full border px-3 py-2 rounded"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label>Thứ tự phiên *</label>
                    <input
                        type="number"
                        name="sess_order"
                        value={formData.sess_order}
                        onChange={handleChange}
                        min={1}
                        className="w-full border px-3 py-2 rounded"
                        required
                    />
                </div>

                <div>
                    <label>Địa điểm</label>
                    <input
                        type="text"
                        name="sess_location"
                        value={formData.sess_location}
                        onChange={handleChange}
                        className="w-full border px-3 py-2 rounded"
                    />
                </div>

                <div>
                    <label>Mô tả</label>
                    <textarea
                        name="sess_description"
                        value={formData.sess_description}
                        onChange={handleChange}
                        className="w-full border px-3 py-2 rounded"
                        rows={3}
                    />
                </div>

                <div className="flex justify-end gap-2">
                    <Button
                        type="button"
                        onClick={() => navigate(`/dashboard/events/view/${eventId}`)}
                    >
                        Hủy
                    </Button>
                    <Button type="submit" className="bg-blue-600 text-white">
                        💾 Cập nhật
                    </Button>
                </div>
            </form>
        </div>
    );
}
