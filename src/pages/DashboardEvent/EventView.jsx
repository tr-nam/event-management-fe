import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MapPin, Users } from "lucide-react";
import { toast } from "react-toastify";
import TabEvent from "@/components/common/TabEvent.jsx";
export default function EventView() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem("authToken");

    // ✅ Lấy thông tin sự kiện
    const fetchEvent = async () => {
        try {
            const res = await axios.get(`http://localhost:8000/api/events/${id}`);
            setEvent(res.data.data);
        } catch (err) {
            console.error("❌ Lỗi khi lấy sự kiện:", err);
            toast.error("Không tìm thấy sự kiện!");
        }
    };

    // ✅ Lấy danh sách phiên sự kiện theo event
    const fetchSessions = async () => {
        if (!token) return; // chỉ lấy khi đã đăng nhập
        try {
            const res = await axios.get(
                `http://localhost:8000/api/event-sessions/by-event/${id}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
            setSessions(res.data.data || []);
        } catch (err) {
            console.error("❌ Lỗi khi lấy danh sách phiên:", err);
        }
    };

    useEffect(() => {
        Promise.all([fetchEvent(), fetchSessions()]).finally(() =>
            setLoading(false)
        );
    }, [id]);

    if (loading)
        return (
            <p className="text-center mt-10 text-gray-500">Đang tải dữ liệu...</p>
        );

    if (!event)
        return (
            <p className="text-center mt-10 text-red-500">Không tìm thấy sự kiện</p>
        );

    return (
        <div className="p-6 space-y-6">
        <TabEvent activeTab="info"/>
            {/* Thông tin sự kiện */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-blue-600">
                        {event.event_title}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {event.event_cover_image && (
                        <img
                            src={`http://localhost:8000${event.event_cover_image}`}
                            alt="Event cover"
                            className="w-full h-64 object-cover rounded-xl shadow"
                        />
                    )}

                    <p className="text-gray-700">{event.event_description}</p>

                    <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>
              {new Date(event.event_start_time).toLocaleString()} →{" "}
                            {new Date(event.event_end_time).toLocaleString()}
            </span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{event.event_location}</span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-600">
                        <Users className="w-4 h-4" />
                        <span>Số lượng tối đa: {event.event_max_participants}</span>
                    </div>

                    {token && (
                        <div className="flex justify-end pt-4">
                            <Button
                                onClick={() =>
                                    navigate(`/dashboard/events/${id}/addeventsession`)
                                }
                                className="bg-blue-600 text-white hover:bg-blue-700"
                            >
                                + Thêm phiên sự kiện
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Danh sách phiên sự kiện */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg font-semibold">
                        Danh sách phiên sự kiện
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {!token ? (
                        <p className="text-gray-500 italic">
                            (Đăng nhập để xem danh sách phiên sự kiện)
                        </p>
                    ) : sessions.length > 0 ? (
                        <ul className="divide-y divide-gray-200">
                            {sessions.map((s) => (
                                <li key={s.sess_id} className="py-3">
                                    <div className="font-medium text-gray-800">{s.sess_name}</div>
                                    <div className="text-sm text-gray-600">
                                        Bắt đầu: {new Date(s.sess_start_time).toLocaleString()} <br />
                                        Kết thúc: {new Date(s.sess_end_time).toLocaleString()}
                                    </div>
                                    {s.sess_description && (
                                        <p className="text-sm text-gray-500 mt-1">
                                            {s.sess_description}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500">Chưa có phiên sự kiện nào.</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
