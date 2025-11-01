import React, { useEffect, useState } from "react";
import EventCard from "../../../components/layouts/Users/EventCard";
import { useAuth } from "../../Auth/AuthContext.jsx";
import authService from "../../../api/Auth/auth";
import { getEventSessionById } from "../../../api/EventSes/eventsession.jsx";

const EventsAttendedTab = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    async function load() {
      if (!user?.user_id && !user?.id) {
        setItems([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const userId = user.user_id || user.id;
        const res = await authService.getRegisteredEvents(userId);
        const raw = Array.isArray(res) ? res : (res?.data || res?.items || []);

        const token = authService.getToken();
        const enriched = await Promise.all(
          (raw || []).map(async (item) => {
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
        const endedItems = enriched.filter((e) => {
          const ended = e?._sessionEnd ? new Date(e._sessionEnd) < now : false;
          return ended;
        });

        const withDisplay = endedItems.map((e) => {
          let attendedStatus = null;
          if (e?.status === "Pending") attendedStatus = "Chưa hoàn thành";
          else if (e?.status === "CheckIn") attendedStatus = "Hoàn thành checkin";
          else if (e?.status === "CheckOut") attendedStatus = "Đã điểm danh";
          return { ...e, _attendedStatus: attendedStatus };
        });

        if (isMounted) setItems(withDisplay);
      } catch (e) {
        if (isMounted) {
          setError(e?.message || "Không thể tải danh sách sự kiện đã tham gia");
          setItems([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [user?.user_id, user?.id]);

  return (
    <div className="p-0">
      {loading ? (
        <div className="py-8 text-center text-gray-500">Đang tải...</div>
      ) : error ? (
        <div className="py-8 text-center text-red-500">{error}</div>
      ) : items.length === 0 ? (
        <div className="py-8 text-center text-gray-500">Bạn chưa có sự kiện nào đã diễn ra.</div>
      ) : (
        <div className="space-y-4 sm:space-y-6">
          {items.map((ev) => (
            <div key={ev.unique_id || ev.id || ev._id}>
              <EventCard event={ev} disableActions statusLabel={ev._attendedStatus} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EventsAttendedTab;
