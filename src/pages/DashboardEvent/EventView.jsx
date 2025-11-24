import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, MapPin, Users } from "lucide-react";
import { toast } from "react-toastify";
import { deleteEventSessions } from "@/api/EventSes/eventsession.jsx";
import TabEvent from "@/components/common/TabEvent";


export default function EventView() {
    const { id } = useParams(); // event ID
    const navigate = useNavigate();
    const token = localStorage.getItem("authToken");

    const [event, setEvent] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchEvent = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/events/${id}`);
            setEvent(res.data.data);
        } catch (err) {
            toast.error("Không tìm thấy sự kiện!");
        }
    };

    const fetchSessions = async () => {
        if (!token) return;
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/event-sessions/by-event/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSessions(res.data.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteSession = async (sess_id) => {
        if (!window.confirm("Bạn có chắc chắn xóa phiên sự kiện?")) return;
        try {
            await deleteEventSessions(sess_id, token);
            setSessions((prev) => prev.filter((s) => s.sess_id !== sess_id));
            toast.success("Đã xóa phiên thành công!");
        } catch (err) {
            toast.error("Xóa phiên thất bại!");
        }
    };

    useEffect(() => {
        Promise.all([fetchEvent(), fetchSessions()]).finally(() => setLoading(false));
    }, [id]);

    if (loading) return <p className="text-center mt-10">Đang tải...</p>;
    if (!event) return <p className="text-center mt-10 text-red-500">Không tìm thấy sự kiện</p>;

    return (
        <div className="p-6 space-y-6">
            {/* Thông tin sự kiện */}
            <TabEvent activeTab="info" />
            
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-blue-600">{event.event_title}</CardTitle>
                </CardHeader>
                <CardContent>
                    {event.event_cover_image && (
                        <img src={`${import.meta.env.VITE_API_ORIGIN}${event.event_cover_image}`} alt="Event" className="w-full h-64 object-cover rounded-xl" />
                    )}
                    <p className="text-gray-700 mt-2">{event.event_description}</p>
                    <div className="flex gap-2 mt-2 items-center">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(event.event_start_time).toLocaleString()} → {new Date(event.event_end_time).toLocaleString()}</span>
                    </div>
                    <div className="flex gap-2 items-center">
                        <MapPin className="w-4 h-4" />
                        <span>{event.event_location}</span>
                    </div>
                    <div className="flex gap-2 items-center">
                        <Users className="w-4 h-4" />
                        <span>Số lượng tối đa: {event.event_max_participants}</span>
                    </div>
                    {token && (
                        <div className="mt-4">
                            <Button onClick={() => navigate(`/dashboard/events/${id}/addeventsession`)}>
                                + Thêm phiên
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Danh sách phiên */}
            <Card>
                <CardHeader>
                    <CardTitle>Danh sách phiên</CardTitle>
                </CardHeader>
                <CardContent>
                    {sessions.length === 0 ? (
                        <p>Chưa có phiên nào.</p>
                    ) : (
                        <ul className="divide-y divide-gray-200">
                            {sessions.map((s) => (
                                <li key={s.sess_id} className="py-3 flex justify-between items-center">
                                    <div>
                                        <div className="font-medium">{s.sess_name}</div>
                                        <div className="text-sm text-gray-600">
                                            {new Date(s.sess_start_time).toLocaleString()} → {new Date(s.sess_end_time).toLocaleString()}
                                        </div>
                                        <div className="font-light">Mô tả: {s.sess_description}</div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button onClick={() => navigate(`/dashboard/events/${id}/editeventsession/${s.sess_id}`)} className="bg-indigo-600">
                                            📝 Chỉnh sửa
                                        </Button>
                                        <Button onClick={() => handleDeleteSession(s.sess_id)} className="bg-red-600">
                                            🗑️ Xóa
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
