import React, { useState } from "react";

export default function AddSessionForm() {
    const [formData, setFormData] = useState({
        sessionName: "",
        order: 1,
        startTime: "",
        endTime: "",
        location: "",
        description: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log(formData);
    };

    return (
        <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow p-8 mt-6">
            <h2 className="text-2xl font-semibold mb-1">Thông tin phiên</h2>
            <p className="text-gray-500 mb-6">
                Vui lòng điền đầy đủ thông tin bắt buộc
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Tên phiên và Thứ tự */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="font-medium mb-1 block">
                            Tên phiên <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="sessionName"
                            value={formData.sessionName}
                            onChange={handleChange}
                            placeholder="Nhập tên phiên (ví dụ: Phiên khai mạc, Thảo luận chuyên đề...)"
                            className="w-full border rounded-lg px-3 py-2 focus:ring focus:ring-blue-200"
                            required
                        />
                    </div>

                    <div>
                        <label className="font-medium mb-1 block">
                            Thứ tự phiên <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            name="order"
                            value={formData.order}
                            onChange={handleChange}
                            min="1"
                            className="w-full border rounded-lg px-3 py-2 focus:ring focus:ring-blue-200"
                            required
                        />
                        <p className="text-sm text-gray-500 mt-1">
                            Thứ tự sắp xếp của phiên trong sự kiện
                        </p>
                    </div>
                </div>

                {/* Thời gian */}
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="font-medium mb-1 block">
                            Thời gian bắt đầu <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="datetime-local"
                            name="startTime"
                            value={formData.startTime}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-3 py-2 focus:ring focus:ring-blue-200"
                            required
                        />
                    </div>

                    <div>
                        <label className="font-medium mb-1 block">
                            Thời gian kết thúc <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="datetime-local"
                            name="endTime"
                            value={formData.endTime}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-3 py-2 focus:ring focus:ring-blue-200"
                            required
                        />
                    </div>
                </div>

                {/* Địa điểm */}
                <div>
                    <label className="font-medium mb-1 block">
                        Địa điểm phiên <span className="text-red-500">*</span>
                    </label>
                    <select
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2 focus:ring focus:ring-blue-200"
                        required
                    >
                        <option value="">Chọn phòng/địa điểm</option>
                        <option>Phòng họp 101</option>
                        <option>Phòng hội thảo A</option>
                        <option>Phòng trực tuyến</option>
                    </select>
                </div>

                {/* Mô tả */}
                <div>
                    <label className="font-medium mb-1 block">Mô tả phiên</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Nhập mô tả chi tiết về nội dung, mục tiêu và các hoạt động trong phiên..."
                        rows="3"
                        maxLength="500"
                        className="w-full border rounded-lg px-3 py-2 focus:ring focus:ring-blue-200"
                    ></textarea>
                    <p className="text-sm text-gray-500 mt-1">Tối đa 500 ký tự</p>
                </div>

                {/* Nút hành động */}
                <div className="flex justify-end gap-3 mt-6">
                    <button
                        type="button"
                        className="border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-100"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        type="button"
                        className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300"
                    >
                        Lưu nháp
                    </button>
                    <button
                        type="submit"
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                        + Tạo phiên
                    </button>
                </div>
            </form>
        </div>
    );
}
