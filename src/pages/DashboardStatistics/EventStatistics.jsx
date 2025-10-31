import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventStatistics } from "@/api/Statistics/statistics";
import { Button } from "@/components/ui/button";

const EventStatistics = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      if (!eventId) return;
      setLoading(true);
      try {
        const res = await getEventStatistics(eventId);
        if (res?.success) {
          setStatistics(res);
        } else {
          console.error("Lỗi dữ liệu thống kê:", res);
        }
      } catch (err) {
        console.error("Lỗi tải thống kê:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [eventId]);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Thống kê sự kiện</h1>
          <p className="text-gray-600">
            Xem báo cáo chi tiết cho sự kiện #{eventId}
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate(-1)}>
          ← Quay lại
        </Button>
      </div>

      <div className="max-w-md bg-white p-6 rounded-xl shadow">
        {loading ? (
          <p className="text-gray-500">Đang tải thống kê...</p>
        ) : statistics ? (
          <>
            <h2 className="text-lg font-semibold mb-3 text-blue-600">
              Kết quả tổng hợp
            </h2>
            <div className="space-y-2 text-sm">
              <p>📋 Tổng số đăng ký: <b>{statistics.total_registrations}</b></p>
              <p>✅ Tổng số tham gia: <b>{statistics.total_participants}</b></p>
              <p>🎯 Tỷ lệ hoàn thành: <b>{statistics.completion_rate}%</b></p>
            </div>
          </>
        ) : (
          <p className="text-gray-500">Không có dữ liệu thống kê cho sự kiện này.</p>
        )}
      </div>
    </div>
  );
};

export default EventStatistics;
