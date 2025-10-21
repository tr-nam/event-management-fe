import React, { useEffect, useState } from 'react';
import statisticsApi from '@/api/Statistics/statistics';

function Statistics({ eventId }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const res = await statisticsApi.getEventStatistics(eventId);
      if (res.success !== false) {
        setData(res);
      } else {
        console.error(res.message);
      }
    };
    fetchData();
  }, [eventId]);

  if (!data) return <div>Loading...</div>;

  return (
    <div>
      <h1>Thống kê sự kiện</h1>
      <p>SL đăng ký: {data.total_registered}</p>
      <p>SL tham gia: {data.total_checked_in}</p>
      <p>Tỷ lệ hoàn thành: {data.completion_rate}%</p>
    </div>
  );
}

export default Statistics;
