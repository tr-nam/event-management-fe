// src/pages/Info/tabs/RewardsTab.jsx
import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import auth from "../../../api/Auth/auth";
import { Gift, CheckCircle } from "lucide-react";
import { toast } from "react-toastify";

const rewardsList = [
  { points: 1, name: "Voucher 1K" },
  { points: 5, name: "Voucher 5K" },
  { points: 10, name: "Miễn phí vận chuyển" },
  { points: 20, name: "Voucher 20K" },
  { points: 30, name: "Áo thun (mốc 30)" },
];

const RewardsTab = () => {
  const { userData } = useOutletContext();
  const [points, setPoints] = useState({ total_reward_points: 0, total_practice_points: 0 });
  const [loading, setLoading] = useState(true);

  const maxPoints = rewardsList[rewardsList.length - 1].points || 30;

  useEffect(() => {
    const fetchPoints = async () => {
      if (!userData?.user_id && !userData?.id) return;
      setLoading(true);
      try {
        const userId = userData.user_id || userData.id;
        const res = await auth.getPoints(userId);
        if (res.success) setPoints(res.data);
        else toast.error("Không thể tải điểm (lỗi API).");
      } catch (err) {
        console.error("Lỗi khi lấy điểm:", err);
        toast.error("Lỗi kết nối khi tải điểm thưởng.");
      } finally {
        setLoading(false);
      }
    };
    fetchPoints();
  }, [userData]);

  const currentPoints = points.total_reward_points || 0;
  const percent = Math.min(100, Math.round((currentPoints / maxPoints) * 100));
  const nextReward = rewardsList.find(reward => currentPoints < reward.points);

  if (loading) return <div className="p-6 text-gray-500">Đang tải điểm thưởng...</div>;

  return (
    <div className="p-6 sm:p-8 bg-white">
      {/* Tiêu đề */}
      <div className="border-b pb-4 mb-6">
        <h3 className="text-xl font-bold text-gray-800">Điểm thưởng & Quà tặng</h3>
      </div>

      {/* Layout chính: desktop row, mobile column */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Mốc quà bên trái */}
        <div className="flex-1 space-y-4">
          <h4 className="text-lg font-semibold text-gray-800 mb-4">Các mốc quà tặng</h4>
          {rewardsList.map(reward => {
            const hasAchieved = currentPoints >= reward.points;
            return (
              <div
                key={reward.points}
                className={`p-4 rounded-lg flex items-center justify-between border transition-transform duration-300 ${
                  hasAchieved
                    ? "bg-white border-gray-200 shadow-sm hover:shadow-md hover:scale-105"
                    : "bg-gray-50 border-gray-200 opacity-70 hover:opacity-100 hover:scale-105"
                }`}
              >
                {/* Icon & Tên quà */}
                <div className="flex items-center">
                  <div
                    className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                      hasAchieved ? "bg-blue-100 text-blue-600" : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    <Gift className="w-6 h-6" strokeWidth={1.5} />
                  </div>
                  <div className="ml-4">
                    <p className={`font-semibold ${hasAchieved ? "text-gray-900" : "text-gray-600"}`}>
                      {reward.name}
                    </p>
                    <p className="text-sm text-gray-500">Mốc {reward.points} điểm</p>
                  </div>
                </div>

                {/* Badge trạng thái */}
                {hasAchieved ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700 animate-pulse">
                    <CheckCircle className="-ml-1 mr-1.5 w-4 h-4" strokeWidth={2.5} />
                    Đã đạt
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-200 text-gray-700">
                    Chưa đạt
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Khối điểm thưởng & thanh progress bên phải */}
        <div className="flex-1 self-start text-center p-6 sm:p-10 border border-blue-200 rounded-xl bg-blue-50 shadow-inner max-w-sm mx-auto lg:mx-0">
          <p className="text-base sm:text-lg text-blue-700 mb-2">Điểm thưởng của tôi</p>
          <h3 className="text-5xl sm:text-6xl font-extrabold text-blue-600">
            {currentPoints}/<span className="text-gray-400">{maxPoints}</span>
          </h3>

          {/* Progress bar với gradient */}
          <div className="w-full bg-gray-200 h-3 rounded-full mt-6 overflow-hidden shadow-inner">
            <div
              className="h-3 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${percent}%`, background: "linear-gradient(to right, #60a5fa, #3b82f6)" }}
            ></div>
          </div>

          <p className="text-sm text-gray-500 mt-3">
            {nextReward ? (
              <>
                Còn <span className="font-bold text-gray-700">{nextReward.points - currentPoints}</span> điểm để đạt mốc{" "}
                <span className="font-bold text-blue-600">"{nextReward.name}"</span>
              </>
            ) : (
              "Chúc mừng! Bạn đã đạt mốc điểm cao nhất."
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default RewardsTab;
