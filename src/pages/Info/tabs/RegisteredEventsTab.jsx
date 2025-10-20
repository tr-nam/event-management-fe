import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import EventCard from "../../../components/layouts/Users/EventCard";
import auth from "../../../api/Auth/auth";
import toast from "react-hot-toast";

const RegisteredEventsTab = () => {
  const { userData } = useOutletContext();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRegisteredEvents = async () => {
      if (!userData?.user_id && !userData?.id) return;

      try {
        const userId = userData.user_id || userData.id;
        const res = await auth.getRegisteredEvents(userId);
        if (res.success) {
          setEvents(res.data || []);
        } else {
          toast.error(res?.message || "Không thể tải danh sách sự kiện đã đăng ký");
        }
      } catch (err) {
        console.error("Lỗi khi lấy sự kiện đã đăng ký:", err);
        toast.error("Lỗi khi tải dữ liệu");
      } finally {
        setLoading(false);
      }
    };

    fetchRegisteredEvents();
  }, [userData]);

  const handleAction = (event) => {
    // Xử lý hành động check-in hoặc các hành động khác
    console.log("Action triggered for event:", event);
    // Có thể thêm logic check-in, mua vé, etc.
  };

  if (loading) {
    return (
      <div className="p-0">
        <div className="py-8 text-center text-gray-500">Đang tải danh sách sự kiện...</div>
      </div>
    );
  }

  return (
    <div className="p-0">
      {events.length === 0 ? (
        <div className="py-8 text-center text-gray-500">Bạn chưa đăng ký sự kiện nào.</div>
      ) : (
        <div className="space-y-4 sm:space-y-6">
          {events.map((ev) => (
            <EventCard
              key={ev.id || ev._id}
              event={ev}
              type="registered"
              onAction={handleAction}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RegisteredEventsTab;
