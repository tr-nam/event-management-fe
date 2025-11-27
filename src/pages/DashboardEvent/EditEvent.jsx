import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Button } from "@/components/ui/button";
import { updateEvent } from "@/api/events.js";
import axios from "axios";


const BASE_URL = import.meta.env.VITE_API_URL;
const API_UNIT_URL = `${BASE_URL}/organizing-units`;
const API_SEMESTER_URL = `${BASE_URL}/semesters`;
const API_EVENT_URL = `${BASE_URL}/events`;

export default function EditEventForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    const [event, setEvent] = useState({
        code: "",
        title: "",
        type: "",
        max: "",
        description: "",
        startTime: "",
        endTime: "",
        location: "",
        points_id: "",
        semesterId: "",
        faculty_ids: [],
        coverFile: null,
        coverURL: "",
        previewImage: ""
    });

    const [units, setUnits] = useState([]);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [semesters, setSemesters] = useState([]);

    // === Fetch dữ liệu ban đầu ===
    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem("authToken");
            if (!token) return toast.error("Vui lòng đăng nhập!");
            const headers = { Authorization: `Bearer ${token}` };

            try {
                const [unitRes, semesterRes, eventRes] = await Promise.all([
                    axios.get(API_UNIT_URL, { headers }),
                    axios.get(API_SEMESTER_URL, { headers }),
                    axios.get(`${API_EVENT_URL}/${id}`, { headers }),
                ]);

                setUnits(unitRes.data || []);
                setSemesters(semesterRes.data || []);

                const e = eventRes.data.data || eventRes.data;
                setEvent({
                    code: e.event_code || "",
                    title: e.event_title || "",
                    type: e.event_type || "",
                    max: e.event_max_participants || "",
                    description: e.event_description || "",
                    startTime: e.event_start_time ? e.event_start_time.replace(" ", "T").slice(0,16) : "",
                    endTime: e.event_end_time ? e.event_end_time.replace(" ", "T").slice(0,16) : "",
                    location: e.event_location || "",
                    points_id: e.points_id || "",
                    semesterId: e.semester_id || "",
                    faculty_ids: e.faculty_ids || [],
                    coverFile: null,
                    coverURL: "",
                    previewImage: e.event_cover_image ? `${import.meta.env.VITE_API_ORIGIN}${e.event_cover_image}` : ""
                });

            } catch (err) {
                console.error(err);
                toast.error("Không thể tải dữ liệu sự kiện!");
            }
        };

        fetchData();
    }, [id]);

    // === Đóng dropdown khi click ngoài ===
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // === Xử lý input ===
    const handleChange = (e) => {
        const { name, value } = e.target;
        setEvent(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setEvent(prev => ({
            ...prev,
            coverFile: file || null,
            coverURL: "",
            previewImage: file ? URL.createObjectURL(file) : ""
        }));
    };

    const handleURLChange = (e) => {
        const url = e.target.value;
        setEvent(prev => ({
            ...prev,
            coverURL: url,
            coverFile: null,
            previewImage: url
        }));
    };

    const toggleUnit = (id) => {
        setEvent(prev => ({
            ...prev,
            faculty_ids: prev.faculty_ids.includes(id)
                ? prev.faculty_ids.filter(u => u !== id)
                : [...prev.faculty_ids, id]
        }));
    };
    const validateEvent = () => {
        const {
            code,
            title,
            description,
            type,
            startTime,
            endTime,
            location,
            faculty_ids,
            points_id,
            semesterId,
            coverFile,
            coverURL
        } = event;

        // Mã sự kiện
        if (!code) return "⚠ Mã sự kiện không được để trống!";
        if (code.length > 20) return "⚠ Mã sự kiện không quá 20 ký tự!";
        if (!/^[a-zA-Z0-9_-]+$/.test(code)) return "⚠ Mã sự kiện chỉ được chứa chữ, số, gạch dưới hoặc gạch ngang!";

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
        if (new Date(startTime) <= new Date()) return "⚠ Thời gian bắt đầu phải sau thời điểm hiện tại!";
        if (new Date(endTime) <= new Date(startTime)) return "⚠ Thời gian kết thúc phải sau thời gian bắt đầu!";

        // Địa điểm
        if (!location) return "⚠ Vui lòng nhập địa điểm!";

        // Đơn vị tổ chức
        if (!faculty_ids || faculty_ids.length === 0) return "⚠ Vui lòng chọn ít nhất 1 đơn vị tổ chức!";

        // Điểm & Học kỳ
        if (!points_id) return "⚠ Vui lòng chọn điểm rèn luyện!";
        if (!semesterId) return "⚠ Vui lòng chọn học kỳ!";

        // Ảnh bìa
        if (coverFile && coverFile.size > 5*1024*1024) return "⚠ Ảnh bìa không quá 5MB!";
        if (coverURL && !/^https?:\/\/.+\.(jpg|jpeg|png|gif)$/i.test(coverURL)) return "⚠ URL ảnh không hợp lệ!";

        return null; // Hợp lệ
    };
    // === Submit form ===
    const handleUpdateEvent = async (e) => {
        e.preventDefault();
        const errorMsg = validateEvent();
        if (errorMsg) return toast.error(errorMsg);
        try {
            await updateEvent(id, event);
            toast.success("Sự kiện đã được cập nhật thành công!");
            setTimeout(() => {
                navigate("/dashboard/events");
            }, 1000);
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || "Không thể cập nhật sự kiện!");
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <ToastContainer position="top-right" autoClose={3000} />
            <div className="max-w-3xl mx-auto bg-white p-6 rounded-2xl shadow-md">
                <h2 className="text-2xl font-semibold mb-1">Chỉnh sửa sự kiện</h2>
                <p className="text-gray-500 mb-6 text-sm">Cập nhật thông tin sự kiện hiện có</p>

                <div className="space-y-4">
                    {/* Mã & tiêu đề */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input name="code" value={event.code} onChange={handleChange} placeholder="Mã sự kiện *"
                               className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500" />
                        <input name="title" value={event.title} onChange={handleChange} placeholder="Tiêu đề *"
                               className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500" />
                    </div>

                    {/* Loại & số lượng */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <select name="type" value={event.type} onChange={handleChange}
                                className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700">
                            <option value="">Loại sự kiện *</option>
                            <option value="1">Công khai</option>
                            <option value="2">Nội bộ</option>
                        </select>
                        <input name="max" type="number" min="0" value={event.max} onChange={handleChange} placeholder="Số lượng tối đa (0 nếu không giới hạn)"
                               className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500" />
                    </div>

                    {/* Học kỳ & điểm */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <select name="semesterId" value={event.semesterId} onChange={handleChange}
                                className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700">
                            <option value="">Chọn học kỳ *</option>
                            {semesters.map(s => <option key={s.semester_id} value={s.semester_id}>{s.semester_name}</option>)}
                        </select>
                        <select name="points_id" value={event.points_id} onChange={handleChange}
                                className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700">
                            <option value="">Chọn điểm rèn luyện *</option>
                            {[1,2,3,4,5,6].map(p => <option key={p} value={p}>{p} điểm</option>)}
                        </select>
                    </div>

                    {/* Mô tả */}
                    <textarea name="description" value={event.description} onChange={handleChange} placeholder="Mô tả sự kiện"
                              className="w-full border rounded-lg p-2 h-24 focus:ring-blue-500 focus:border-blue-500" />

                    {/* Thời gian */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-gray-600 mb-1 block">Thời gian bắt đầu *</label>
                            <input type="datetime-local" name="startTime" value={event.startTime} onChange={handleChange}
                                   className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label className="text-sm text-gray-600 mb-1 block">Thời gian kết thúc *</label>
                            <input type="datetime-local" name="endTime" value={event.endTime} onChange={handleChange}
                                   className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                    </div>

                    {/* Địa điểm & đơn vị */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input name="location" value={event.location} onChange={handleChange} placeholder="Địa điểm *"
                               className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500" />
                        <div className="relative" ref={dropdownRef}>
                            <label className="text-sm text-gray-600 mb-1 block">Đơn vị tổ chức *</label>
                            <div className="border rounded-lg p-2 cursor-pointer bg-white h-10 flex items-center"
                                 onClick={() => setDropdownOpen(!dropdownOpen)}>
                                {event.faculty_ids.length === 0
                                    ? <span className="text-gray-500">Chọn đơn vị</span>
                                    : units.filter(u => event.faculty_ids.includes(u.organizing_id))
                                        .map(u => u.organizing_name).join(", ")}
                            </div>
                            {dropdownOpen && (
                                <div className="absolute z-10 mt-1 w-full border rounded-lg bg-white shadow-lg max-h-60 overflow-y-auto p-2">
                                    {units.map(u => (
                                        <div key={u.organizing_id} className="flex items-center mb-1 p-1 hover:bg-gray-100 rounded">
                                            <input type="checkbox" checked={event.faculty_ids.includes(u.organizing_id)}
                                                   onChange={() => toggleUnit(u.organizing_id)}
                                                   className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
                                            <label className="text-sm">{u.organizing_name}</label>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Ảnh bìa */}
                    <div>
                        <label className="text-sm text-gray-600 mb-1 block">Ảnh bìa sự kiện</label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                            <input type="file" accept="image/*" onChange={handleFileChange}
                                   className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                            <input type="text" placeholder="Hoặc dán URL ảnh" value={event.coverURL} onChange={handleURLChange}
                                   className="w-full border rounded-lg p-2 focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        {event.previewImage && (
                            <div className="mt-4">
                                <p className="text-sm text-gray-600 mb-1">Xem trước:</p>
                                <img src={event.previewImage} alt="Xem trước" className="w-full max-w-sm h-40 object-cover rounded border"
                                     onError={e => e.target.style.display = "none"} />
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end pt-4">
                        <Button onClick={handleUpdateEvent} className="bg-green-600 hover:bg-green-700 px-6 py-2">
                            Cập nhật sự kiện
                        </Button>
                    </div>

                </div>
            </div>
        </div>
    );
}
