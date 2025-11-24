import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import EventCard from "../../../components/layouts/Users/EventCard";
import auth from "../../../api/Auth/auth";
import toast from "react-hot-toast";
import { getEventSessionById } from "../../../api/EventSes/eventsession.jsx";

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
          const list = res.data || [];

          // Lấy thời gian kết thúc phiên để lọc: chỉ giữ các phiên chưa kết thúc
          const token = auth.getToken();
          const enriched = await Promise.all(
            (list || []).map(async (item) => {
              try {
                const sessId = item.session_id;
                if (!sessId) return item;
                const sessRes = await getEventSessionById(sessId, token);
                const sess = sessRes?.data || sessRes;
                return { ...item, _sessionEnd: sess?.sess_end_time, _sessionStart: sess?.sess_start_time };
              } catch (_e) {
                return item;
              }
            })
          );

          const now = new Date();
          const active = enriched.filter((e) => {
            // Ẩn những phiên đã kết thúc hoặc đã CheckOut
            const ended = e?._sessionEnd ? new Date(e._sessionEnd) < now : false;
            return !ended && e?.status !== "CheckOut";
          });

          setEvents(active);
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

  const handleAction = async (event, action) => {
    try {
      if (action === 'checkout-success') {
        setEvents((prev) => prev.filter((e) => (e.unique_id || e.id || e._id) !== (event.unique_id || event.id || event._id)));
        toast.success("Đã chuyển sang 'Sự kiện đã diễn ra'");
        return;
      }

      if (action === 'checkin') {
        toast.success("Chức năng check-in đang được phát triển");
      } else if (action === 'checkout') {
        toast.success("Chức năng check-out đang được phát triển");
      }
    } catch (error) {
      console.error(`Error during ${action}:`, error);
      toast.error(`Lỗi khi ${action === 'checkin' ? 'check-in' : 'check-out'}`);
    }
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
              key={ev.unique_id || ev.id || ev._id}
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
