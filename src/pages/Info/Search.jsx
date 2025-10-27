// src/pages/Info/Search.jsx
import React, { useState, useEffect } from "react";
import { fetchAllEvents } from "@/api/events";

// ✅ Hàm debounce đơn giản (có thể chỉnh delay)
function useDebounce(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

function SearchPage() {
  const [keyword, setKeyword] = useState("");
  const [filters, setFilters] = useState({
    event_type: "",
    location: "",
    start_from: "",
    start_to: "",
    format: "",
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Tạo biến debounce từ keyword và filters
  const debouncedKeyword = useDebounce(keyword, 2000);
  const debouncedFilters = useDebounce(filters, 2000);

  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);
      setError("");
      try {
        const { items } = await fetchAllEvents({
          keyword: debouncedKeyword,
          event_type: debouncedFilters.event_type,
          start_from: debouncedFilters.start_from,
          start_to: debouncedFilters.start_to,
          event_location: debouncedFilters.location,
          event_format: debouncedFilters.format,
          per_page: 6,
        });

        setResults(items || []);
      } catch (err) {
        console.error("❌ Lỗi khi tải sự kiện:", err);
        setError("Không thể tải danh sách sự kiện. Vui lòng thử lại sau.");
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, [debouncedKeyword, debouncedFilters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">🔍 Tìm kiếm sự kiện</h1>

      {/* Ô tìm kiếm */}
      <div className="mb-6">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Nhập tên, mã hoặc mô tả sự kiện..."
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Bộ lọc nâng cao */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div>
          <label className="block text-sm text-gray-600 mb-1">🏷️ Loại sự kiện</label>
          <select
            value={filters.event_type}
            onChange={(e) => handleFilterChange("event_type", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">Tất cả</option>
            <option value="1">Hội thảo</option>
            <option value="2">Workshop</option>
            <option value="3">Văn hóa</option>
            <option value="4">Hội nghị</option>
            <option value="5">Triển lãm</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">📍 Địa điểm</label>
          <input
            type="text"
            value={filters.location}
            onChange={(e) => handleFilterChange("location", e.target.value)}
            placeholder="VD: Hà Nội, HCM..."
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">📅 Từ ngày</label>
          <input
            type="date"
            value={filters.start_from}
            onChange={(e) => handleFilterChange("start_from", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">📅 Đến ngày</label>
          <input
            type="date"
            value={filters.start_to}
            onChange={(e) => handleFilterChange("start_to", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600 mb-1">💻 Hình thức</label>
          <select
            value={filters.format}
            onChange={(e) => handleFilterChange("format", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">Tất cả</option>
            <option value="online">Trực tuyến</option>
            <option value="offline">Trực tiếp</option>
          </select>
        </div>
      </div>

      {/* Trạng thái */}
      {loading && <p>🔄 Đang tải kết quả...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && !error && results.length === 0 && (
        <p className="text-gray-500 italic">Không tìm thấy sự kiện nào.</p>
      )}

      {/* Kết quả */}
      {!loading && !error && results.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((e) => (
            <div
              key={e.event_id}
              className="border rounded-xl shadow hover:shadow-lg transition bg-white overflow-hidden"
            >
              <img
                src={
                  e.event_cover_image && e.event_cover_image.trim() !== ""
                    ? e.event_cover_image
                    : "/images/no-image.png"
                }
                alt={e.event_title}
                className="w-full h-40 object-cover"
                onError={(ev) => {
                  ev.target.src = "/images/no-image.png";
                }}
              />
              <div className="p-4">
                <h2 className="font-semibold text-lg truncate">
                  {e.event_title || "Không có tiêu đề"}
                </h2>
                <p className="text-gray-600 text-sm mt-1">
                  {e.event_start_time?.slice(0, 10)} →{" "}
                  {e.event_end_time?.slice(0, 10)}
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  📍 {e.event_location || "Không rõ địa điểm"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchPage;
