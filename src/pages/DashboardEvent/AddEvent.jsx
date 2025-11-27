import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css"; // Đã comment lại để tránh lỗi build
import { useNavigate } from "react-router-dom";

// API Endpoints_id
const BASE_URL = import.meta.env.VITE_API_URL;
const API_EVENT_URL = `${BASE_URL}/events`;
const API_UNIT_URL = `${BASE_URL}/organizing-units`;
const API_SEMESTER_URL = `${BASE_URL}/semesters`;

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

    // === State điểm và học kỳ ===
    const [points_id, setpoints_id] = useState(""); // Lưu giá trị điểm (1-6)
    const [semesterId, setSemesterId] = useState("");

    // === State đơn vị tổ chức ===
    const [units, setUnits] = useState([]);
    const [selectedUnits, setSelectedUnits] = useState([]);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    // === State học kỳ ===
    const [semesters, setSemesters] = useState([]);

    // === State ảnh ===
    const [coverFile, setCoverFile] = useState(null);
    const [coverURL, setCoverURL] = useState("");
    const [previewImage, setPreviewImage] = useState("");

    // === Lấy danh sách đơn vị & học kỳ ===
    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem("authToken");
            if (!token) {
                toast.error("Phiên đăng nhập hết hạn, vui lòng đăng nhập lại.");
                // navigate("/login");
                return;
            }

            const authHeaders = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            try {
                const [unitRes, semesterRes] = await Promise.all([
                    axios.get(API_UNIT_URL, authHeaders),
                    axios.get(API_SEMESTER_URL, authHeaders)
                ]);

                setUnits(unitRes.data);
                setSemesters(semesterRes.data || []);

            } catch (error) {
                console.error("Lỗi tải dữ liệu (đơn vị/học kỳ):", error);
                toast.error("Không thể tải dữ liệu cần thiết cho form.");
            }
        };
        fetchData();
    }, [navigate]);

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
        } else {
             setPreviewImage(""); // Xóa preview nếu không chọn file
        }
    };

    const handleURLChange = (e) => {
        const url = e.target.value;
        setCoverURL(url);
        setCoverFile(null);
        setPreviewImage(url); // Hiển thị URL làm preview
    };
    const validateEvent = () => {
        // Mã sự kiện
        if (!eventCode) return "⚠ Mã sự kiện không được để trống!";
        if (eventCode.length > 20) return "⚠ Mã sự kiện không quá 20 ký tự!";
        if (!/^[a-zA-Z0-9_-]+$/.test(eventCode)) return "⚠ Mã sự kiện chỉ được chứa chữ, số, gạch dưới hoặc gạch ngang!";

        // Tiêu đề
        if (!title) return "⚠ Tiêu đề không được để trống!";
        if (title.length > 200) return "⚠ Tiêu đề không quá 200 ký tự!";

        // Mô tả
        if (description.length > 500) return "⚠ Mô tả không quá 500 ký tự!";

        // Loại sự kiện
        if (!type) return "⚠ Vui lòng chọn loại sự kiện!";

        // Thời gian
        if (!startTime) return "⚠ Vui lòng chọn thời gian bắt đầu!";
        if (!endTime) return "⚠ Vui lòng chọn thời gian kết thúc!";
        if (new Date(startTime) <= new Date()) return "⚠ Thời gian bắt đầu phải sau hiện tại!";
        if (new Date(endTime) <= new Date(startTime)) return "⚠ Thời gian kết thúc phải sau thời gian bắt đầu!";

        // Địa điểm
        if (!location) return "⚠ Vui lòng nhập địa điểm!";

        // Đơn vị tổ chức
        if (selectedUnits.length === 0) return "⚠ Vui lòng chọn ít nhất 1 đơn vị tổ chức!";

        // Điểm & Học kỳ
        if (!points_id) return "⚠ Vui lòng chọn điểm rèn luyện!";
        if (!semesterId) return "⚠ Vui lòng chọn học kỳ!";

        // Ảnh bìa
        if (coverFile && coverFile.size > 5*1024*1024) return "⚠ Ảnh bìa không quá 5MB!";
        if (coverURL && !/^https?:\/\/.+\.(jpg|jpeg|png|gif)$/i.test(coverURL)) return "⚠ URL ảnh không hợp lệ!";

        return null; // Hợp lệ
    };

    // === Tạo sự kiện ===
    const handleCreateEvent = async () => {
        const token = localStorage.getItem("authToken");

        if (!token) return toast.error("❌ Vui lòng đăng nhập trước khi tạo sự kiện!");

        // ✅ Kiểm tra trường bắt buộc
        if (!eventCode || !title || !type || !startTime || !endTime || !location || selectedUnits.length === 0 || !points_id || !semesterId) {
            return toast.error("⚠ Vui lòng điền đầy đủ các trường bắt buộc (*)");
        }
        const errorMsg = validateEvent();
        if (errorMsg) return toast.error(errorMsg);
        if (new Date(startTime) <= new Date()) return toast.error("⚠ Thời gian bắt đầu phải sau thời điểm hiện tại!");
        if (new Date(endTime) <= new Date(startTime)) return toast.error("⚠ Thời gian kết thúc phải sau thời gian bắt đầu!");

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
        formData.append("points_id", points_id);
        formData.append("semester_id", semesterId);

        if (coverFile) {
            formData.append("event_cover_image", coverFile);
        } else if (coverURL) {
            formData.append("event_cover_image_url", coverURL);
        }

        try {
            const res = await axios.post(API_EVENT_URL, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });

            if (res.data.success) {
                toast.success("✅ Tạo sự kiện thành công!");
                setTimeout(() => {
                    navigate('/dashboard/events')
                }, 1000);

                // Reset form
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
                setpoints_id("");
                setSemesterId("");
            } else {
                toast.error(res.data.message || "❌ Có lỗi xảy ra khi tạo sự kiện!");
            }
        } catch (error) {
            console.error("Lỗi khi gọi API tạo sự kiện:", error);
            if (error.response && error.response.data && error.response.data.errors) {
                // Lấy thông báo lỗi đầu tiên từ backend
                const firstError = Object.values(error.response.data.errors)[0][0];
                toast.error(firstError || "❌ Dữ liệu không hợp lệ!");
            } else {
                toast.error(error.response?.data?.message || "❌ Lỗi máy chủ hoặc mạng!");
            }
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
                            className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <input
                            type="text"
                            placeholder="Tiêu đề *"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Loại & số lượng */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700"
                        >
                            <option value="">Loại sự kiện *</option>
                            <option value="1">Công khai</option>
                            <option value="2">Nội bộ</option>
                            {/* Thêm các loại khác nếu cần */}
                        </select>
                        <input
                            type="number"
                            placeholder="Số lượng tối đa (0 nếu không giới hạn)"
                            value={maxParticipants}
                            onChange={(e) => setMaxParticipants(e.target.value)}
                             min="0" // Cho phép nhập 0
                            className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Học kỳ & Điểm */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <select
                            value={semesterId}
                            onChange={(e) => setSemesterId(e.target.value)}
                            className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700"
                        >
                            <option value="">Chọn học kỳ *</option>
                            {semesters.map((semester) => (
                                <option key={semester.semester_id} value={semester.semester_id}>
                                    {semester.semester_name}
                                </option>
                            ))}
                        </select>
                        <select
                            value={points_id}
                            onChange={(e) => setpoints_id(e.target.value)}
                            className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700"
                        >
                            <option value="">Chọn điểm rèn luyện *</option>
                            {[1, 2, 3, 4, 5, 6].map((p) => (
                                <option key={p} value={p}>{p} điểm</option>
                            ))}
                        </select>
                    </div>

                    {/* Mô tả */}
                    <textarea
                        placeholder="Mô tả sự kiện"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full border rounded-lg p-2 h-24 focus:ring-blue-500 focus:border-blue-500"
                    />

                    {/* Thời gian */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                             <label className="text-sm text-gray-600 mb-1 block">Thời gian bắt đầu *</label>
                             <input
                                type="datetime-local"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                       <div>
                             <label className="text-sm text-gray-600 mb-1 block">Thời gian kết thúc *</label>
                             <input
                                type="datetime-local"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500"
                             />
                        </div>
                    </div>

                    {/* Địa điểm & đơn vị */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            type="text"
                            placeholder="Địa điểm *"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <div className="relative" ref={dropdownRef}>
                             <label className="text-sm text-gray-600 mb-1 block">Đơn vị tổ chức *</label>
                            <div
                                className="border rounded-lg p-2 cursor-pointer bg-white h-10 flex items-center" // Thêm style
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                            >
                                {selectedUnits.length === 0
                                    ? <span className="text-gray-500">Chọn đơn vị</span>
                                    : units
                                        .filter((u) => selectedUnits.includes(u.organizing_id))
                                        .map((u) => u.organizing_name)
                                        .join(", ")}
                            </div>
                            {dropdownOpen && (
                                <div className="absolute z-10 mt-1 w-full border rounded-lg bg-white shadow-lg max-h-60 overflow-y-auto p-2">
                                    {units.map((unit) => (
                                        <div key={unit.organizing_id} className="flex items-center mb-1 p-1 hover:bg-gray-100 rounded">
                                            <input
                                                type="checkbox"
                                                id={`unit-${unit.organizing_id}`} // Thêm id cho label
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
                                                className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                            />
                                            <label htmlFor={`unit-${unit.organizing_id}`} className="text-sm"> {/* Thêm label */}
                                                 {unit.organizing_name}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Ảnh */}
                     <div>
                        <label className="text-sm text-gray-600 mb-1 block">Ảnh bìa sự kiện</label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            />
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Hoặc dán URL ảnh"
                                    value={coverURL}
                                    onChange={handleURLChange}
                                    className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                                {coverURL && !coverFile && ( // Nút xóa URL
                                    <button
                                        type="button"
                                        onClick={() => { setCoverURL(""); setPreviewImage(""); }}
                                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        aria-label="Xóa URL"
                                    >
                                        &times;
                                    </button>
                                )}
                             </div>
                        </div>
                         {previewImage && (
                            <div className="mt-4">
                                <p className="text-sm text-gray-600 mb-1">Xem trước:</p>
                                <img
                                    src={previewImage}
                                    alt="Xem trước ảnh bìa"
                                    className="w-full max-w-sm h-40 object-cover rounded border"
                                    onError={(e) => { e.target.style.display='none'; /* Ẩn nếu URL lỗi */ }}
                                />
                            </div>
                        )}
                    </div>


                    {/* Nút tạo sự kiện */}
                    <div className="flex justify-end pt-4">
                        <Button onClick={handleCreateEvent} className="bg-blue-600 hover:bg-blue-700 px-6 py-2">
                            Tạo sự kiện
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

