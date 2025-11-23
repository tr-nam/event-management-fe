import React, { useEffect, useState } from "react";
import axios from "axios";
import TabEvent from "@/components/common/TabEvent.jsx";
import dayjs from "dayjs";

export default function EventAttendance({ eventId }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [sending, setSending] = useState(false);

    // Form email
    const [emailSubject, setEmailSubject] = useState("");
    const [emailContent, setEmailContent] = useState("");

    useEffect(() => {
        if (!eventId) return;

        const fetchRegistrations = async () => {
            setLoading(true);
            setError(null);
            try {
                const token = localStorage.getItem("authToken");
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/registrations/event/${eventId}/users`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.data && Array.isArray(res.data.users)) {
                    setUsers(res.data.users);
                } else if (Array.isArray(res.data)) {
                    setUsers(res.data);
                } else {
                    setUsers([]);
                }
            } catch (err) {
                console.error(err);
                setError("Không thể tải dữ liệu đăng ký");
            } finally {
                setLoading(false);
            }
        };

        fetchRegistrations();
    }, [eventId]);

    const toggleSelectUser = (userId) => {
        setSelectedUsers(prev =>
            prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
        );
    };

    const toggleSelectAll = () => {
        if (selectedUsers.length === users.length) {
            setSelectedUsers([]);
        } else {
            setSelectedUsers(users.map(u => u.user_id));
        }
    };

    const sendEmail = async () => {
        if (selectedUsers.length === 0) return alert("Vui lòng chọn ít nhất 1 sinh viên.");
        if (!emailSubject || !emailContent) return alert("Vui lòng điền đầy đủ tiêu đề và nội dung email.");

        setSending(true);
        try {
            const token = localStorage.getItem("authToken");
            await axios.post(
                `${import.meta.env.VITE_API_URL}/registrations/send-confirmation`,
                {
                    user_ids: selectedUsers,
                    event_id: eventId,
                    subject: emailSubject,
                    content: emailContent
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            alert("Đã gửi email xác nhận thành công!");
            setEmailSubject("");
            setEmailContent("");
            setSelectedUsers([]);
        } catch (err) {
            console.error(err);
            alert("Gửi email thất bại!");
        } finally {
            setSending(false);
        }
    };

    if (loading) return <p>Đang tải danh sách người đăng ký...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="p-4 space-y-6">
            <TabEvent activeTab="attendance" eventId={eventId} />

            <h3 className="text-xl font-semibold">Danh sách người đăng ký sự kiện</h3>

            <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                    <tr>
                        <th className="px-4 py-2 border">
                            <input
                                type="checkbox"
                                checked={selectedUsers.length === users.length && users.length > 0}
                                onChange={toggleSelectAll}
                            />
                        </th>
                        <th className="px-4 py-2 border text-left">ID</th>
                        <th className="px-4 py-2 border text-left">Tên</th>
                        <th className="px-4 py-2 border text-left">Email</th>
                        <th className="px-4 py-2 border text-left">Trạng thái</th>
                        <th className="px-4 py-2 border text-left">Ngày đăng ký</th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {users.length === 0 ? (
                        <tr>
                            <td colSpan="6" className="text-center py-4">
                                Chưa có người đăng ký
                            </td>
                        </tr>
                    ) : (
                        users.map((user, index) => (
                            <tr key={user.user_id ?? index} className="hover:bg-gray-50">
                                <td className="px-4 py-2 border text-center">
                                    <input
                                        type="checkbox"
                                        checked={selectedUsers.includes(user.user_id)}
                                        onChange={() => toggleSelectUser(user.user_id)}
                                    />
                                </td>
                                <td className="px-4 py-2 border">{user.user_id ?? "-"}</td>
                                <td className="px-4 py-2 border">{user.name ?? "-"}</td>
                                <td className="px-4 py-2 border">{user.email ?? "-"}</td>
                                <td className="px-4 py-2 border">
                                    {user.status === 1 ? "Đã đăng ký" : "Chưa đăng ký"}
                                </td>
                                <td className="px-4 py-2 border">
                                    {user.registered_at
                                        ? dayjs(user.registered_at).format("DD/MM/YYYY HH:mm")
                                        : "-"}
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>

            {/* Form gửi email */}
            <div className="p-4 border rounded-lg space-y-4 bg-gray-50">
                <h4 className="text-lg font-semibold">Gửi email xác nhận</h4>
                <div className="space-y-2">
                    <input
                        type="text"
                        placeholder="Tiêu đề email"
                        className="w-full px-3 py-2 border rounded-md"
                        value={emailSubject}
                        onChange={(e) => setEmailSubject(e.target.value)}
                    />
                    <textarea
                        placeholder="Nội dung email"
                        className="w-full px-3 py-2 border rounded-md"
                        rows={5}
                        value={emailContent}
                        onChange={(e) => setEmailContent(e.target.value)}
                    />
                    <button
                        onClick={sendEmail}
                        disabled={sending || selectedUsers.length === 0}
                        className={`px-4 py-2 rounded-md text-white font-semibold ${
                            selectedUsers.length === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
                        }`}
                    >
                        {sending ? "Đang gửi..." : "Gửi email"}
                    </button>
                </div>
            </div>
        </div>
    );
}
