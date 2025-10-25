import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

const API_EVENT_URL = "http://localhost:8000/api/events";
const API_UNIT_URL = "http://localhost:8000/api/organizing-units";

export default function AddEventForm() {
    // === State sự kiện ===
    const [eventCode, setEventCode] = useState("");
    const [title, setTitle] = useState("");
    const [type, setType] = useState("");
    const [maxParticipants, setMaxParticipants] = useState("");
    const [description, setDescription] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [location, setLocation] = useState("");
    const navigate = useNavigate();

    // === State đơn vị tổ chức ===
    const [units, setUnits] = useState([]);
    const [selectedUnits, setSelectedUnits] = useState([]);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    // === State ảnh ===
    const [coverFile, setCoverFile] = useState(null);
    const [coverURL, setCoverURL] = useState("");
    const [previewImage, setPreviewImage] = useState("");

    // === Lấy danh sách đơn vị ===
    useEffect(() => {
        const fetchUnits = async () => {
            try {
                const res = await axios.get(API_UNIT_URL);
                setUnits(res.data);
            } catch (error) {
                console.error("Lấy danh sách đơn vị lỗi:", error);
            }
        };
        fetchUnits();
    }, []);

    // Đóng dropdown khi click ra ngoài
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // === Xử lý ảnh ===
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
    const handleCreateEvent = async () => {
        const token = localStorage.getItem("authToken");

        if (!token) return toast.error("Vui lòng đăng nhập!");
        if (!eventCode || !title || !type || !startTime || !endTime || !location || selectedUnits.length === 0)
            return toast.error("Vui lòng điền đầy đủ các trường bắt buộc!");

        if (new Date(startTime) <= new Date()) return toast.error("Thời gian bắt đầu phải sau hiện tại!");
        if (new Date(endTime) <= new Date(startTime)) return toast.error("Thời gian kết thúc phải sau thời gian bắt đầu!");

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
        formData.append("faculty_ids", JSON.stringify(selectedUnits));

        if (coverFile) formData.append("event_cover_image", coverFile);
        else if (coverURL) formData.append("event_cover_image_url", coverURL);

        try {
            const res = await axios.post(API_EVENT_URL, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });

            if (res.data.success) {
                toast.success("Tạo sự kiện thành công!");
                setTimeout(() =>{
                    navigate('/dashboard/events')
                },1000)
                // Reset form sự kiện
                setEventCode("");
                setTitle("");
                setType("");
                setMaxParticipants("");
                setDescription("");
                setStartTime("");
                setEndTime("");
                setLocation("");
                setSelectedUnits([]);
                setCoverFile(null);
                setCoverURL("");
                setPreviewImage("");
            } else {
                toast.error(res.data.message || "Có lỗi xảy ra!");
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

                <div className="space-y-4">
                    {/* Mã & tiêu đề */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            type="text"
                            placeholder="Mã sự kiện *"
                            value={eventCode}
                            onChange={(e) => setEventCode(e.target.value)}
                            className="w-full border rounded-lg p-2"
                        />
                        <input
                            type="text"
                            placeholder="Tiêu đề *"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full border rounded-lg p-2"
                        />
                    </div>

                    {/* Loại & số lượng */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="w-full border rounded-lg p-2"
                        >
                            <option value="">Loại sự kiện *</option>
                            <option value="1">Công khai</option>
                            <option value="2">Nội bộ</option>
                        </select>
                        <input
                            type="number"
                            placeholder="Số lượng tối đa"
                            value={maxParticipants}
                            onChange={(e) => setMaxParticipants(e.target.value)}
                            className="w-full border rounded-lg p-2"
                        />
                    </div>

                    {/* Mô tả */}
                    <textarea
                        placeholder="Mô tả"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full border rounded-lg p-2 h-24"
                    />

                    {/* Thời gian */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            type="datetime-local"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                            className="w-full border rounded-lg p-2"
                        />
                        <input
                            type="datetime-local"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            className="w-full border rounded-lg p-2"
                        />
                    </div>

                    {/* Địa điểm & đơn vị */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            type="text"
                            placeholder="Địa điểm *"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="w-full border rounded-lg p-2"
                        />
                        <div className="relative" ref={dropdownRef}>
                            <div
                                className="border rounded-lg p-2 cursor-pointer"
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                            >
                                {selectedUnits.length === 0
                                    ? "Chọn đơn vị tổ chức *"
                                    : units
                                        .filter((u) => selectedUnits.includes(u.organizing_id))
                                        .map((u) => u.organizing_name)
                                        .join(", ")}
                            </div>
                            {dropdownOpen && (
                                <div className="absolute z-10 mt-1 w-full border rounded-lg bg-white shadow-lg max-h-60 overflow-y-auto p-2">
                                    {units.map((unit) => (
                                        <div key={unit.organizing_id} className="flex items-center mb-1">
                                            <input
                                                type="checkbox"
                                                value={unit.organizing_id}
                                                checked={selectedUnits.includes(unit.organizing_id)}
                                                onChange={(e) => {
                                                    const id = parseInt(e.target.value);
                                                    if (e.target.checked)
                                                        setSelectedUnits([...selectedUnits, id]);
                                                    else
                                                        setSelectedUnits(
                                                            selectedUnits.filter((uid) => uid !== id)
                                                        );
                                                }}
                                                className="mr-2"
                                            />
                                            <span>{unit.organizing_name}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Ảnh */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="file" accept="image/*" onChange={handleFileChange} className="w-full" />
                        <input
                            type="text"
                            placeholder="URL ảnh"
                            value={coverURL}
                            onChange={handleURLChange}
                            className="w-full border rounded-lg p-2"
                        />
                    </div>
                    {previewImage && (
                        <img
                            src={previewImage}
                            alt="Preview"
                            className="mt-4 w-64 h-40 object-cover rounded"
                        />
                    )}

                    {/* Nút tạo sự kiện */}
                    <div className="flex justify-end mt-4">
                        <Button onClick={handleCreateEvent} className="bg-blue-600 hover:bg-blue-700">
                            Tạo sự kiện
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
