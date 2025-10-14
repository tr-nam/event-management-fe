import React from "react";
import { Link, useNavigate } from 'react-router-dom'; // <-- ĐÃ THÊM useNavigate
import {
  Search,
  Bell,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button.jsx";

export default function BannerManager() {
  // KHỞI TẠO HOOK ĐIỀU HƯỚNG
  const navigate = useNavigate();

  // Dữ liệu mẫu (TẠM THÊM ID ĐỂ PHỤC VỤ CHỨC NĂNG SỬA)
  const banners = [
    {
      id: 1, // <-- THÊM ID
      title: "Banner Khuyến Mãi Tết",
      desc: "Khuyến mãi đặc biệt dành cho dịp Tết Nguyên Đán...",
      image: "https://via.placeholder.com/60x40.png?text=Banner1",
      link: "https://example.com/tet-promotion",
      status: true,
      updated: "15/01/2024 10:30 AM",
    },
    {
      id: 2, // <-- THÊM ID
      title: "Banner Sản Phẩm Mới",
      desc: "Giới thiệu dòng sản phẩm mới nhất với công nghệ tiên tiến...",
      image: "https://via.placeholder.com/60x40.png?text=Banner2",
      link: "https://example.com/new-products",
      status: false,
      updated: "12/01/2024 02:45 PM",
    },
    {
      id: 3, // <-- THÊM ID
      title: "Banner Hội Thảo",
      desc: "Tham gia hội thảo về xu hướng công nghệ 2024...",
      image: "https://via.placeholder.com/60x40.png?text=Banner3",
      link: "https://example.com/conference",
      status: true,
      updated: "10/01/2024 08:45 AM",
    },
  ];

  // Hàm xử lý khi bấm nút Sửa
  const handleEdit = (bannerId) => {
    // Điều hướng đến đường dẫn đã cấu hình: /dashboard/banner/edit/ID
    navigate(`/dashboard/banners/editbanner/${bannerId}`);
  };

  return (
      <div className="min-h-screen bg-gray-100 text-gray-800">
        {/* Main content */}
        <main className="max-w-6xl mx-auto mt-6 bg-white rounded-2xl shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xl font-semibold">Quản lý banner</h2>
              <p className="text-sm text-gray-500">
                Quản lý và theo dõi tất cả banner của hệ thống
              </p>
            </div>
            <Button>
              <Link
                  to="/dashboard/banners/addbanner">
                + Thêm banner
              </Link>

            </Button>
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
                <th className="p-3 text-left">
                  <input type="checkbox" />
                </th>
                <th className="p-3 text-left">Tiêu đề</th>
                <th className="p-3 text-left">Mô tả</th>
                <th className="p-3 text-left">Ảnh banner</th>
                <th className="p-3 text-left">Link</th>
                <th className="p-3 text-center">Trạng thái</th>
                <th className="p-3 text-center">Ngày cập nhật</th>
                <th className="p-3 text-center">Hành động</th>
              </tr>
              </thead>
              <tbody>
              {banners.map((b, i) => (
                  <tr key={i} className="border-t hover:bg-gray-50">
                    <td className="p-3">
                      <input type="checkbox" />
                    </td>
                    <td className="p-3">{b.title}</td>
                    <td className="p-3 text-gray-600">{b.desc}</td>
                    <td className="p-3">
                      <img
                          src={b.image}
                          alt="banner"
                          className="w-14 h-9 rounded"
                      />
                    </td>
                    <td className="p-3 text-blue-600 underline">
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
                      {/* CẬP NHẬT NÚT SỬA ĐỂ GỌI handleEdit VỚI ID CỦA BANNER */}
                      <button
                          onClick={() => handleEdit(b.id)} // Truyền ID của banner vào hàm
                          className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button className="text-red-600 hover:text-red-800">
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
            <span>Hiển thị 1–3 trong 24 kết quả</span>
            <div className="flex items-center space-x-2">
              <button className="p-2 border rounded hover:bg-gray-100">
                <ChevronLeft size={16} />
              </button>
              <button className="px-3 py-1 border rounded bg-indigo-600 text-white">
                1
              </button>
              <button className="px-3 py-1 border rounded hover:bg-gray-100">
                2
              </button>
              <button className="px-3 py-1 border rounded hover:bg-gray-100">
                3
              </button>
              <button className="p-2 border rounded hover:bg-gray-100">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </main>
      </div>
  );
}