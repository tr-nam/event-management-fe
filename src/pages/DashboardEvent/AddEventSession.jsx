import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button.jsx";
import { createEventSessions } from "@/api/EventSes/eventsession.jsx";

export default function AddEventSession() {
    const { id: eventId } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        sess_name: "",
        sess_start_time: "",
        sess_end_time: "",
        sess_location: "",
        sess_description: "",
        sess_order: 1,
    });

    const [errors, setErrors] = useState({});

    // Format datetime-local -> MySQL DATETIME
    const formatDateTime = (dt) => {
        if (!dt) return null;
        const d = new Date(dt);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        const hh = String(d.getHours()).padStart(2, "0");
        const min = String(d.getMinutes()).padStart(2, "0");
        const ss = String(d.getSeconds()).padStart(2, "0");
        return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

        if (errors[name]) setErrors({ ...errors, [name]: "" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("authToken");
        if (!token) {
            toast.error("Vui lòng đăng nhập!");
            return;
        }

        const payload = {
            ...formData,
            event_id: eventId,
            sess_order: Number(formData.sess_order),
            sess_start_time: formatDateTime(formData.sess_start_time),
            sess_end_time: formatDateTime(formData.sess_end_time),
        };

        // Dùng toast.promise để hiển thị trạng thái loading / success / error
        toast
            .promise(createEventSessions(payload, token), {
                loading: "Đang tạo phiên...",
                success: "Tạo phiên thành công!",
                error: "Có lỗi khi tạo phiên!",
            })
            .then(() => {
                setErrors({});
                // Delay 1s để toast hiển thị trước khi chuyển trang
                setTimeout(() => navigate(`/dashboard/events/view/${eventId}`), 1000);
            })
            .catch((err) => {
                const msg = err.response?.data?.message || "Có lỗi khi tạo phiên!";
                if (msg.includes("thứ tự")) {
                    setErrors({
                        sess_order: "Thứ tự phiên đã tồn tại, vui lòng chọn số khác.",
                    });
                } else if (msg.includes("xung đột") || msg.includes("trùng")) {
                    setErrors({
                        sess_start_time:
                            "Thời gian phiên bị trùng với phiên khác, vui lòng chọn thời gian khác.",
                    });
                } else {
                    toast.error(msg);
                }
            });
    };

    return (
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow p-8 mt-6">
            <h2 className="text-2xl font-semibold mb-6">Tạo mới phiên</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Tên phiên */}
                <div>
                    <label className="font-medium mb-1 block">
                        Tên phiên <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="sess_name"
                        value={formData.sess_name}
                        onChange={handleChange}
                        required
                        className="w-full border rounded-lg px-3 py-2"
                        placeholder="Nhập tên phiên"
                    />
                </div>

                {/* Thời gian bắt đầu / kết thúc */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="font-medium mb-1 block">
                            Thời gian bắt đầu <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="datetime-local"
                            name="sess_start_time"
                            value={formData.sess_start_time}
                            onChange={handleChange}
                            required
                            className="w-full border rounded-lg px-3 py-2"
                        />
                        {errors.sess_start_time && (
                            <p className="text-red-500 mt-1 text-sm">
                                {errors.sess_start_time}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="font-medium mb-1 block">
                            Thời gian kết thúc <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="datetime-local"
                            name="sess_end_time"
                            value={formData.sess_end_time}
                            onChange={handleChange}
                            required
                            className="w-full border rounded-lg px-3 py-2"
                        />
                    </div>
                </div>

                {/* Thứ tự phiên */}
                <div>
                    <label className="font-medium mb-1 block">
                        Thứ tự phiên <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="number"
                        name="sess_order"
                        value={formData.sess_order}
                        onChange={handleChange}
                        min={1}
                        required
                        className="w-full border rounded-lg px-3 py-2"
                    />
                    {errors.sess_order && (
                        <p className="text-red-500 mt-1 text-sm">{errors.sess_order}</p>
                    )}
                </div>

                {/* Địa điểm */}
                <div>
                    <label className="font-medium mb-1 block">Địa điểm</label>
                    <input
                        type="text"
                        name="sess_location"
                        value={formData.sess_location}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2"
                        placeholder="Nhập địa điểm (nếu có)"
                    />
                </div>

                {/* Mô tả */}
                <div>
                    <label className="font-medium mb-1 block">Mô tả phiên</label>
                    <textarea
                        name="sess_description"
                        value={formData.sess_description}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2"
                        rows={3}
                        placeholder="Mô tả chi tiết"
                    />
                </div>

                {/* Nút */}
                <div className="flex justify-end gap-3 mt-6">
                    <Button
                        type="button"
                        onClick={() => navigate(`/dashboard/events/view/${eventId}`)}
                        className="border px-4 py-2 rounded-lg"
                    >
                        Hủy
                    </Button>
                    <Button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                    >
                        + Tạo phiên
                    </Button>
                </div>
            </form>
        </div>
    );
}
