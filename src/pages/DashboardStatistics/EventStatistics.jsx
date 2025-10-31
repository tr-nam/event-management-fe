import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getEventStatistics } from "@/api/Statistics/statistics";
import { Button } from "@/components/ui/button";
import TabEvent from "@/components/common/TabEvent";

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
    <div className="flex flex-col min-h-[calc(100dvh-64px)] bg-gradient-to-b from-gray-50 to-gray-100 px-5 py-6 sm:px-8 sm:py-8 font-sans">
      {" "}
      <div className="max-w-3xl w-full mx-auto flex-1 space-y-6">
        {/* Header */}{" "}
        <div className="flex justify-between items-center">
          {" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
              Thống kê sự kiện{" "}
            </h1>{" "}
            <p className="text-gray-600 text-sm">
              Báo cáo chi tiết cho sự kiện #{eventId}{" "}
            </p>{" "}
          </div>{" "}
        </div>
        
        {/* Tabs */}
        <TabEvent />
        {/* Card thống kê */}
        <div className="bg-white rounded-2xl shadow-md p-6 transition-all duration-300 hover:shadow-lg">
          {loading ? (
            <p className="text-gray-500 animate-pulse">Đang tải thống kê...</p>
          ) : statistics ? (
            <div>
              <h2 className="text-lg font-semibold mb-4 text-indigo-600 border-b border-indigo-100 pb-2">
                Kết quả tổng hợp
              </h2>
              <div className="space-y-2 text-gray-700 text-sm">
                <p>
                  📋 Tổng số đăng ký:{" "}
                  <b className="text-gray-900">
                    {statistics.total_registrations}
                  </b>
                </p>
                <p>
                  ✅ Tổng số tham gia:{" "}
                  <b className="text-gray-900">
                    {statistics.total_participants}
                  </b>
                </p>
                <p>
                  🎯 Tỷ lệ hoàn thành:{" "}
                  <b className="text-gray-900">{statistics.completion_rate}%</b>
                </p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500">
              Không có dữ liệu thống kê cho sự kiện này.
            </p>
          )}
        </div>
      </div>
      {/* Khoảng cách nhỏ phía dưới để tránh dính với menu */}
      <div className="h-4"></div>
    </div>
  );
};

export default EventStatistics;
