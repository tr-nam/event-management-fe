// pages/Info/tabs/AccountTab.js

import React, { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { Input } from "@/components/ui/input";

/**
 * Helper: Định dạng chuỗi ngày ISO (T...Z) sang dd/MM/yyyy
 */
const formatDate = (isoString) => {
  if (!isoString) {
    return null; // Trả về null nếu không có ngày
  }
  try {
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Tháng bắt đầu từ 0
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch (error) {
    console.error("Lỗi định dạng ngày:", error);
    return null; // Trả về null nếu ngày không hợp lệ
  }
};

/**
 * Component con: Hiển thị Input (chỉ đọc)
 * Đã thêm placeholder để hiển thị khi giá trị rỗng
 */
const InputField = ({ label, value }) => (
  <div className="flex flex-col mb-4">
    <label className="text-sm font-medium text-gray-700 mb-1">{label}</label>
    <Input
      value={value || ""} // Giá trị là rỗng nếu null/undefined
      placeholder="—" // Hiển thị "—" nếu rỗng
      readOnly
      className="bg-gray-100 placeholder:text-gray-400"
    />
  </div>
);

const AccountTab = () => {
  const { userData: data } = useOutletContext();
  const [formData, setFormData] = useState({
    name: "",
    mssv: "",
    email: "",
    phone: "",
    faculty: "",
    class: "",
    dob: "",
    gender: "",
    address: "",
  });

  useEffect(() => {
    if (data) {
      setFormData({
        name: data.full_name || "Không có tên",
        mssv: data.student_id || "Không có mã", // Sẽ là rỗng (placeholder sẽ hiển thị)
        email: data.email || "Không có email",
        phone: data.phone || "Không có số điện thoại",
        faculty: data.faculty?.faculty_name || "Không có khoa", // Sẽ là rỗng
        class: data.class?.class_name || "Không có lớp", // Sẽ là rỗng
        dob: formatDate(data.date_of_birth), // <-- SỬA ĐỔI: Dùng hàm định dạng
        gender: data.gender || "", // Sẽ là rỗng
        address: data.address || "", // Sẽ là rỗng
      });
    }
  }, [data]); // Phụ thuộc vào `data`

  if (!data) {
    return (
      <div className="text-gray-500 text-center py-6">
        Không có dữ liệu người dùng
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 bg-white rounded-lg shadow">
      <h3 className="text-xl font-bold mb-6 text-gray-800">Thông tin cá nhân</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
        <InputField label="Họ và tên" value={formData.name} />
        <InputField label="Mã số sinh viên" value={formData.mssv} />
        <InputField label="Email" value={formData.email} />
        <InputField label="Số điện thoại" value={formData.phone} />
        <InputField label="Khoa" value={formData.faculty} />
        <InputField label="Lớp" value={formData.class} />
        <InputField label="Ngày sinh" value={formData.dob} />
        <InputField label="Giới tính" value={formData.gender} />
        <div className="md:col-span-2">
          <InputField label="Địa chỉ" value={formData.address} />
        </div>
      </div>
    </div>
  );
};

export default AccountTab;