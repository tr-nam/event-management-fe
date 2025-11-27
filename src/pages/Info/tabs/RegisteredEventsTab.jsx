import React, { useEffect, useState, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import EventCard from "../../../components/layouts/Users/EventCard";
import auth from "../../../api/Auth/auth";
import toast from "react-hot-toast";
import { getEventSessionById } from "../../../api/EventSes/eventsession.jsx";

const RegisteredEventsTab = () => {
  const { userData } = useOutletContext();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const errorToastShown = useRef(false);
  const POLL_INTERVAL = 2000; // Giảm xuống 2 giây để cập nhật nhanh hơn

  useEffect(() => {
    let intervalId;
    let isMounted = true;

    const fetchRegisteredEvents = async (isInitial = false) => {
      const userId = userData?.user_id || userData?.id;
      if (!userId || !isMounted) return;

      if (isInitial) {
        setLoading(true);
      }

      try {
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

          if (isMounted) {
            // So sánh với events hiện tại để phát hiện thay đổi trạng thái
            setEvents((prevEvents) => {
              // Tìm các event có thay đổi trạng thái
              const statusChanged = active.some((newEvent) => {
                const oldEvent = prevEvents.find(
                  (e) => e.unique_id === newEvent.unique_id
                );
                return oldEvent && oldEvent.status !== newEvent.status;
              });

              // Nếu có thay đổi trạng thái, hiển thị thông báo
              if (statusChanged && !isInitial) {
                const changedEvent = active.find((newEvent) => {
                  const oldEvent = prevEvents.find(
                    (e) => e.unique_id === newEvent.unique_id
                  );
                  return oldEvent && oldEvent.status !== newEvent.status;
                });

                if (changedEvent) {
                  if (
                    changedEvent.status === "CheckIn" &&
                    prevEvents.find((e) => e.unique_id === changedEvent.unique_id)
                      ?.status === "Pending"
                  ) {
                    toast.success("Check-in thành công!", { duration: 3000 });
                  } else if (
                    changedEvent.status === "CheckOut" &&
                    prevEvents.find((e) => e.unique_id === changedEvent.unique_id)
                      ?.status === "CheckIn"
                  ) {
                    toast.success("Check-out thành công!", { duration: 3000 });
                  }
                }
              }

              return active;
            });
            errorToastShown.current = false;
          }
        } else if (!errorToastShown.current) {
          toast.error(res?.message || "Không thể tải danh sách sự kiện đã đăng ký");
          errorToastShown.current = true;
        }
      } catch (err) {
        console.error("Lỗi khi lấy sự kiện đã đăng ký:", err);
        if (!errorToastShown.current) {
          toast.error("Lỗi khi tải dữ liệu");
          errorToastShown.current = true;
        }
      } finally {
        if (isInitial && isMounted) {
          setLoading(false);
        }
      }
    };

    fetchRegisteredEvents(true);
    intervalId = setInterval(() => fetchRegisteredEvents(false), POLL_INTERVAL);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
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
