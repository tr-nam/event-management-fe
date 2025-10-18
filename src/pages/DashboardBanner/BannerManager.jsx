import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit2, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import BannerApi from "../../api/Banner/banner.js";

// Ảnh dự phòng khi ảnh thực tế không tải được.
const PLACEHOLDER_IMAGE = "https://placehold.co/60x36/cccccc/333333?text=Banner";

export default function BannerManager() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  // State quản lý các ID banner có URL ảnh bị lỗi
  const [errorUrls, setErrorUrls] = useState({});

  // PHÂN TRANG
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  // HÀM XỬ LÝ LỖI ẢNH: Đánh dấu ID banner là lỗi để hiển thị placeholder
  const handleImageError = (id) => {
    if (!errorUrls[id]) {
      setErrorUrls(prev => ({ ...prev, [id]: true }));
    }
  };

  const fetchBanners = async () => {
    try {
      setLoading(true);
      // BannerApi.getAll() đã đảm bảo URL ảnh là tuyệt đối
      const data = await BannerApi.getAll();
      const formatted = data.map((b) => ({
        id: b.media_id,
        title: b.media_title,
        desc: b.media_detail_link || "Không có mô tả",
        image: b.media_image_url,
        link: b.media_detail_link || "#",
        status: b.media_is_active,
        updated: new Date(b.updated_at).toLocaleDateString('vi-VN'),
      }));
      setBanners(formatted);
      setLoading(false);
    } catch (err) {
      console.error("Lỗi khi lấy banner:", err);
      setLoading(false);
    }
  };

  // 💡 HÀM XỬ LÝ XÓA BANNER
  const handleDelete = async (id, title) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa banner "${title}" không? Hành động này không thể hoàn tác.`)) {
      setLoading(true);
      try {
        const result = await BannerApi.delete(id);
        if (result) {
          alert(`Banner "${title}" đã được xóa thành công.`);
          // Cập nhật lại danh sách banner
          fetchBanners();
          // Đảm bảo không còn lỗi nếu ID này đã từng bị lỗi ảnh
          setErrorUrls(prev => {
            const newErrors = { ...prev };
            delete newErrors[id];
            return newErrors;
          });
        } else {
          alert(`Lỗi khi xóa banner "${title}". Vui lòng kiểm tra console.`);
          setLoading(false);
        }
      } catch (error) {
        console.error("Lỗi xóa banner:", error);
        alert("Có lỗi xảy ra trong quá trình xóa.");
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  if (loading) {
    return (
        <div className="min-h-screen flex items-center justify-center">
          <p>Đang tải banner...</p>
        </div>
    );
  }

  // Lấy danh sách banner của trang hiện tại
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentBanners = banners.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(banners.length / itemsPerPage);

  return (
      <div className="min-h-screen bg-gray-100 text-gray-800">
        <main className="max-w-6xl mx-auto mt-6 bg-white rounded-2xl shadow p-6">
          {/* Header + nút thêm banner */}
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xl font-semibold">Quản lý banner</h2>
              <p className="text-sm text-gray-500">
                Quản lý và theo dõi tất cả banner của hệ thống
              </p>
            </div>
            <Link to="/dashboard/banners/addbanner">
              <Button>+ Thêm banner</Button>
            </Link>
          </div>

          {/* Search + Filter */}
          <div className="flex items-center space-x-3 mb-4">
            <input
                type="text"
                placeholder="Tìm kiếm banner..."
                className="w-1/2 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
              <option>Tất cả trạng thái</option>
              <option>Hiển thị</option>
              <option>Ẩn</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-gray-200 rounded-lg">
              <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left w-10">
                  <input type="checkbox" />
                </th>
                <th className="p-3 text-left w-1/4">Tiêu đề</th>
                <th className="p-3 text-left w-24">Ảnh banner</th>
                <th className="p-3 text-left">Link</th>
                <th className="p-3 text-center w-24">Trạng thái</th>
                <th className="p-3 text-center w-28">Ngày cập nhật</th>
                <th className="p-3 text-center w-20">Hành động</th>
              </tr>
              </thead>
              <tbody>
              {currentBanners.map((b) => (
                  <tr key={b.id} className="border-t hover:bg-gray-50">
                    <td className="p-3">
                      <input type="checkbox" />
                    </td>
                    <td className="p-3">{b.title}</td>
                    <td className="p-3">
                      <img
                          src={errorUrls[b.id] || !b.image ? PLACEHOLDER_IMAGE : b.image}
                          alt={b.title || "banner"}
                          onError={() => handleImageError(b.id)}
                          className="w-14 h-9 rounded object-cover border border-gray-200"
                      />
                    </td>
                    <td className="p-3 text-blue-600 underline truncate max-w-xs">
                      <a href={b.link} target="_blank" rel="noreferrer">
                        {b.link}
                      </a>
                    </td>
                    <td className="p-3 text-center">
                      <label className="inline-flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            className="sr-only peer"
                            defaultChecked={b.status}
                        />
                        <div className="w-10 h-5 bg-gray-300 peer-checked:bg-indigo-600 rounded-full relative transition">
                          <div className="absolute w-4 h-4 bg-white rounded-full top-0.5 left-0.5 peer-checked:translate-x-5 transition"></div>
                        </div>
                      </label>
                    </td>
                    <td className="p-3 text-center">{b.updated}</td>
                    <td className="p-3 text-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-800">
                        <Edit2 size={16} />
                      </button>

                      {/* 💡 GẮN HÀM XỬ LÝ XÓA VÀO NÚT TRASH2 */}
                      <button
                          className="text-red-600 hover:text-red-800"
                          onClick={() => handleDelete(b.id, b.title)}
                          disabled={loading} // Vô hiệu hóa khi đang tải
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
              ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
          <span>
            Hiển thị {indexOfFirst + 1}–{Math.min(indexOfLast, banners.length)} trong {banners.length} kết quả
          </span>
            <div className="flex items-center space-x-2">
              <button
                  className="p-2 border rounded hover:bg-gray-100 disabled:opacity-50"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                  <button
                      key={i}
                      className={`px-3 py-1 border rounded ${
                          currentPage === i + 1 ? "bg-indigo-600 text-white" : "hover:bg-gray-100"
                      } disabled:opacity-50`}
                      disabled={currentPage === i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </button>
              ))}
              <button
                  className="p-2 border rounded hover:bg-gray-100 disabled:opacity-50"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </main>
      </div>
  );
}