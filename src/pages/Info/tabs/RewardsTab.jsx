// src/pages/Info/tabs/RewardsTab.jsx
import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import auth from "../../../api/Auth/auth";

const RewardsTab = () => {
  const { userData } = useOutletContext(); // ✅ lấy userData từ Profile.jsx
  const [points, setPoints] = useState({ points_reward: 0, points_practice: 0 });
  const [loading, setLoading] = useState(true);
  const [maxPoints] = useState(30);

  useEffect(() => {
    const fetchPoints = async () => {
      if (!userData?.user_id && !userData?.id) return; // tránh lỗi undefined

      try {
        const userId = userData.user_id || userData.id; // ✅ fallback id
        const res = await auth.getPoints(userId);
        if (res.success) setPoints(res.data);
      } catch (err) {
        console.error("Lỗi khi lấy điểm:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPoints();
  }, [userData]);

  const currentPoints = points.points_reward || 0;
  const percent = Math.min(100, Math.round((currentPoints / maxPoints) * 100));

  if (loading)
    return <div className="p-6 text-gray-500">Đang tải điểm thưởng...</div>;

  return (
    <div className="p-6 sm:p-8 bg-white">
      <div className="flex justify-between items-start border-b pb-4 mb-6">
        <h3 className="text-xl font-bold text-gray-800">Danh sách quà tặng</h3>
        <button className="text-sm text-blue-600 hover:underline">Xem tất cả</button>
      </div>

      <div className="text-center p-6 sm:p-10 border border-blue-200 rounded-xl bg-blue-50 shadow-inner">
        <p className="text-base sm:text-lg text-blue-700 mb-2">Điểm thưởng của tôi</p>
        <h3 className="text-5xl sm:text-6xl font-extrabold text-blue-600">
          {currentPoints}/<span className="text-gray-400">{maxPoints}</span>
        </h3>

        <div className="w-full bg-gray-200 h-3 rounded-full mt-6">
          <div
            className="h-3 bg-blue-600 rounded-full transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="text-sm text-gray-500 mt-3">{percent}% đạt đến quà tiếp theo</p>
      </div>
    </div>
  );
};

export default RewardsTab;
