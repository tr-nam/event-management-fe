import React, { useState, useEffect } from "react";
import { fetchAllEvents } from "@/api/events";
import { Search, MapPin, Calendar, Tag, Loader2 } from "lucide-react";

// Hook debounce
function useDebounce(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export default function SearchPage() {
  const [keyword, setKeyword] = useState("");
  const [filters, setFilters] = useState({
    event_type: "",
    event_location: "",
    start_from: "",
    start_to: "",
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const debouncedKeyword = useDebounce(keyword, 700);
  const debouncedFilters = useDebounce(filters, 700);

  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);
      setError("");
      try {
        // Lấy nhiều dữ liệu để lọc client-side
        const { items } = await fetchAllEvents({
          keyword: debouncedKeyword,
          per_page: 1000, 
        });

        let filtered = items || [];

        // Filter theo event_type
        if (debouncedFilters.event_type)
          filtered = filtered.filter(
            (e) => String(e.event_type) === String(debouncedFilters.event_type)
          );

        // Filter theo event_location (partial match)
        if (debouncedFilters.event_location)
          filtered = filtered.filter((e) =>
            e.event_location
              ?.toLowerCase()
              .includes(debouncedFilters.event_location.toLowerCase())
          );

        // Filter theo start_from
        if (debouncedFilters.start_from)
          filtered = filtered.filter(
            (e) => e.event_start_time?.slice(0, 10) >= debouncedFilters.start_from
          );

        // Filter theo start_to
        if (debouncedFilters.start_to)
          filtered = filtered.filter(
            (e) => e.event_start_time?.slice(0, 10) <= debouncedFilters.start_to
          );

        setResults(filtered.slice(0, 6)); // Giới hạn 6 kết quả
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
      <h1 className="text-3xl font-bold mb-6 text-blue-600 flex items-center gap-2">
        <Search className="w-7 h-7" /> Tìm kiếm sự kiện
      </h1>

      {/* Ô tìm kiếm */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Nhập tên, mã hoặc mô tả sự kiện..."
          className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
      </div>

      {/* Bộ lọc */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div>
          <label className="flex items-center gap-1 text-sm text-gray-600 mb-1">
            <Tag className="w-4 h-4" /> Loại sự kiện
          </label>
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
            <option value="6">Chuyên đề/Khác</option>
          </select>
        </div>

        <div>
          <label className="flex items-center gap-1 text-sm text-gray-600 mb-1">
            <MapPin className="w-4 h-4" /> Địa điểm
          </label>
          <input
            type="text"
            value={filters.event_location}
            onChange={(e) => handleFilterChange("event_location", e.target.value)}
            placeholder="VD: Phòng 201, Hội trường..."
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="flex items-center gap-1 text-sm text-gray-600 mb-1">
            <Calendar className="w-4 h-4" /> Từ ngày
          </label>
          <input
            type="date"
            value={filters.start_from}
            onChange={(e) => handleFilterChange("start_from", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="flex items-center gap-1 text-sm text-gray-600 mb-1">
            <Calendar className="w-4 h-4" /> Đến ngày
          </label>
          <input
            type="date"
            value={filters.start_to}
            onChange={(e) => handleFilterChange("start_to", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
      </div>

      {/* Trạng thái */}
      {loading && (
        <div className="flex justify-center items-center gap-2 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" /> Đang tải kết quả...
        </div>
      )}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && !error && results.length === 0 && (
        <p className="text-gray-500 italic text-center mt-6">Không tìm thấy sự kiện nào.</p>
      )}

      {/* Kết quả */}
      {!loading && results.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {results.map((e) => (
            <div
              key={e.event_id}
              className="border rounded-xl shadow hover:shadow-lg hover:-translate-y-1 transition bg-white overflow-hidden cursor-pointer"
              onClick={() => (window.location.href = `/event/${e.event_id}`)}
            >
              <img
                src={e.event_cover_image?.trim() || "/images/no-image.png"}
                alt={e.event_title || "Không có tiêu đề"}
                className="w-full h-44 object-cover"
                onError={(ev) => (ev.target.src = "/images/no-image.png")}
              />
              <div className="p-4">
                <h2 className="font-semibold text-lg truncate text-gray-800">
                  {e.event_title || "Không có tiêu đề"}
                </h2>
                <p className="text-gray-600 text-sm mt-1">
                  {e.event_start_time?.slice(0, 10)} → {e.event_end_time?.slice(0, 10)}
                </p>
                <p className="text-gray-500 text-sm mt-1 flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-blue-500" />
                  {e.event_location || "Không rõ địa điểm"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
