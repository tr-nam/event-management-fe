import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:8000/api/events";
const API_SESSION_URL = "http://localhost:8000/api/event-sessions";

export default function AddEventForm() {
    const navigate = useNavigate();

    // === State sự kiện ===
    const [eventCode, setEventCode] = useState("");
    const [title, setTitle] = useState("");
    const [type, setType] = useState("");
    const [maxParticipants, setMaxParticipants] = useState("");
    const [description, setDescription] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [location, setLocation] = useState("");
    const [department, setDepartment] = useState("");

    // === State ảnh ===
    const [coverFile, setCoverFile] = useState(null);
    const [coverURL, setCoverURL] = useState("");
    const [previewImage, setPreviewImage] = useState("");

    // === State phiên sự kiện ===
    const [showSessionForm, setShowSessionForm] = useState(false);
    const [sessionTitle, setSessionTitle] = useState("");
    const [sessionStart, setSessionStart] = useState("");
    const [sessionEnd, setSessionEnd] = useState("");
    const [currentEventId, setCurrentEventId] = useState(null);

    // === Xử lý chọn ảnh ===
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setCoverFile(file);
        setCoverURL("");
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => setPreviewImage(e.target.result);
            reader.readAsDataURL(file);
        }
    };

    const handleURLChange = (e) => {
        setCoverURL(e.target.value);
        setCoverFile(null);
        setPreviewImage(e.target.value);
    };

    // === Tạo sự kiện ===
    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("authToken");

        if (!token) {
            toast.error("Vui lòng đăng nhập trước khi tạo sự kiện!");
            return;
        }

        if (!eventCode || !title || !type || !startTime || !endTime || !location || !department) {
            toast.error("Vui lòng điền đầy đủ các trường bắt buộc!");
            return;
        }

        if (new Date(startTime) <= new Date()) {
            toast.error("Thời gian bắt đầu phải sau hiện tại!");
            return;
        }
        if (new Date(endTime) <= new Date(startTime)) {
            toast.error("Thời gian kết thúc phải sau thời gian bắt đầu!");
            return;
        }

        // Chuyển datetime-local sang định dạng MySQL
        const formattedStartTime = startTime.replace("T", " ") + ":00";
        const formattedEndTime = endTime.replace("T", " ") + ":00";

        const formData = new FormData();
        formData.append("event_code", eventCode);
        formData.append("event_title", title);
        formData.append("event_type", type);
        formData.append("event_max_participants", maxParticipants || 0);
        formData.append("event_description", description || "");
        formData.append("event_start_time", formattedStartTime);
        formData.append("event_end_time", formattedEndTime);
        formData.append("event_location", location);
        formData.append("faculty_id", department);

        if (coverFile) {
            formData.append("event_cover_image", coverFile);
        } else if (coverURL) {
            formData.append("event_cover_image_url", coverURL);
        }
        try {
            const response = await axios.post(API_URL, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });

            if (response.data.success) {
                toast.success("Thêm sự kiện thành công!");
                setCurrentEventId(response.data.data.id);
                setShowSessionForm(true);

                // Reset form
                setEventCode("");
                setTitle("");
                setType("");
                setMaxParticipants("");
                setDescription("");
                setStartTime("");
                setEndTime("");
                setLocation("");
                setDepartment("");
                setCoverFile(null);
                setCoverURL("");
                setPreviewImage("");

                setTimeout(() => navigate("/dashboard/events"), 1500);
            } else {
                toast.error(response.data.message || "Có lỗi xảy ra!");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Lỗi API hoặc dữ liệu gửi không hợp lệ!");
        }
    };

    // === Thêm phiên sự kiện ===
    const handleAddSession = async () => {
        if (!currentEventId) {
            toast.error("Vui lòng tạo sự kiện trước khi thêm phiên!");
            return;
        }
        if (!sessionTitle || !sessionStart || !sessionEnd) {
            toast.error("Vui lòng điền đầy đủ thông tin phiên!");
            return;
        }

        const formattedSessionStart = sessionStart.replace("T", " ") + ":00";
        const formattedSessionEnd = sessionEnd.replace("T", " ") + ":00";
        const token = localStorage.getItem("authToken");

        try {
            const response = await axios.post(
                API_SESSION_URL,
                {
                    event_id: currentEventId,
                    title: sessionTitle,
                    startTime: formattedSessionStart,
                    endTime: formattedSessionEnd,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                toast.success("Thêm phiên sự kiện thành công!");
                setSessionTitle("");
                setSessionStart("");
                setSessionEnd("");
                setShowSessionForm(false);
                setTimeout(() => navigate("/dashboard/events"), 1000);
            } else {
                toast.error(response.data.message || "Có lỗi xảy ra!");
            }
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Lỗi API hoặc dữ liệu gửi không hợp lệ!");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <ToastContainer position="top-right" autoClose={3000} />
            <div className="max-w-3xl mx-auto bg-white p-6 rounded-2xl shadow-md">
                <h2 className="text-2xl font-semibold mb-1">Thêm sự kiện mới</h2>
                <p className="text-gray-500 mb-6 text-sm">Tạo và quản lý thông tin sự kiện</p>

                <form className="space-y-4" onSubmit={handleSubmit}>
                    {/* Mã sự kiện */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mã sự kiện *</label>
                        <input
                            type="text"
                            placeholder="Nhập mã sự kiện"
                            value={eventCode}
                            onChange={(e) => setEventCode(e.target.value)}
                            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    {/* Tiêu đề */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề sự kiện *</label>
                        <input
                            type="text"
                            placeholder="Nhập tên sự kiện"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    {/* Loại & Số lượng */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Loại sự kiện *</label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                                required
                            >
                                <option value="">Chọn loại sự kiện</option>
                                <option value="1">Công khai</option>
                                <option value="2">Nội bộ</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Số lượng tối đa</label>
                            <input
                                type="number"
                                placeholder="Nhập số lượng người tham gia"
                                value={maxParticipants}
                                onChange={(e) => setMaxParticipants(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Mô tả */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả chi tiết</label>
                        <textarea
                            placeholder="Nhập nội dung chi tiết sự kiện"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 h-24"
                        />
                    </div>

                    {/* Thời gian */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Thời gian bắt đầu *</label>
                            <input
                                type="datetime-local"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Thời gian kết thúc *</label>
                            <input
                                type="datetime-local"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                    </div>

                    {/* Địa điểm & Khoa */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Địa điểm *</label>
                            <select
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                                required
                            >
                                <option value="">Chọn địa điểm</option>
                                <option value="Hội trường A">Hội trường A</option>
                                <option value="Hội trường B">Hội trường B</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Khoa quản lý *</label>
                            <select
                                value={department}
                                onChange={(e) => setDepartment(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                                required
                            >
                                <option value="">Chọn khoa/phòng ban</option>
                                <option value="1">CNTT</option>
                                <option value="2">Điện</option>
                            </select>
                        </div>
                    </div>

                    {/* Ảnh bìa */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Ảnh bìa sự kiện</label>
                        <input
                            type="text"
                            placeholder="Nhập URL ảnh bìa"
                            value={coverURL}
                            onChange={handleURLChange}
                            className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 mb-2"
                        />
                        <input type="file" accept="image/*" onChange={handleFileChange} className="w-full mb-2" />
                        {previewImage && (
                            <img src={previewImage} alt="Preview" className="mt-2 w-40 h-40 object-cover rounded-md" />
                        )}
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-4 mt-4">
                        <Button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white flex-1">
                            + Tạo sự kiện
                        </Button>
                        <Button
                            type="button"
                            className="bg-green-500 hover:bg-green-600 text-white flex-1"
                            onClick={() => setShowSessionForm(!showSessionForm)}
                        >
                            + Thêm phiên sự kiện
                        </Button>
                        <Button
                            type="button"
                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 flex-1"
                            onClick={() => {
                                setEventCode("");
                                setTitle("");
                                setType("");
                                setMaxParticipants("");
                                setDescription("");
                                setStartTime("");
                                setEndTime("");
                                setLocation("");
                                setDepartment("");
                                setCoverFile(null);
                                setCoverURL("");
                                setPreviewImage("");
                                setShowSessionForm(false);
                            }}
                        >
                            Hủy bỏ
                        </Button>
                    </div>
                </form>

                {/* Form phiên sự kiện */}
                {showSessionForm && (
                    <div className="mt-6 p-4 border rounded-lg bg-gray-50">
                        <h3 className="text-lg font-semibold mb-3">Thêm phiên cho sự kiện</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <input
                                type="text"
                                placeholder="Tên phiên"
                                value={sessionTitle}
                                onChange={(e) => setSessionTitle(e.target.value)}
                                className="border rounded-lg p-2 focus:ring-2 focus:ring-green-500"
                            />
                            <input
                                type="datetime-local"
                                value={sessionStart}
                                onChange={(e) => setSessionStart(e.target.value)}
                                className="border rounded-lg p-2 focus:ring-2 focus:ring-green-500"
                            />
                            <input
                                type="datetime-local"
                                value={sessionEnd}
                                onChange={(e) => setSessionEnd(e.target.value)}
                                className="border rounded-lg p-2 focus:ring-2 focus:ring-green-500"
                            />
                        </div>
                        <Button
                            type="button"
                            className="mt-3 bg-green-500 hover:bg-green-600 text-white"
                            onClick={handleAddSession}
                        >
                            + Lưu phiên
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
