import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input"; 
import { Button } from "@/components/ui/button";

// --- COMPONENTS CON TÁI SỬ DỤNG ---

const UserHeader = ({ userData }) => (
  <div className="text-center p-6 sm:p-8 bg-white shadow-md">
    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full mx-auto mb-4 bg-gray-300 relative overflow-hidden border-4 border-white shadow-lg">
      <img
        src={userData?.avatar || "path/to/user/image.jpg"}
        alt={userData?.name || "User"}
        className="w-full h-full object-cover"
      />
      <div className="absolute bottom-0 right-0 bg-white p-1 rounded-full border border-gray-200 cursor-pointer text-lg">
        📸
      </div>
    </div>
    <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
      {userData?.name || "Người dùng"}
    </h2>
    <p className="text-sm sm:text-base text-gray-500">
      MSSV: {userData?.mssv || "—"}
    </p>
  </div>
);

// --- COMPONENT CARD SỰ KIỆN ---
const EventCard = ({ event, type }) => {
  let buttonLabel = "";
  let buttonClass = "bg-blue-600 text-white";
  let showCheckOut = false;

  if (type === "registered") {
    if (event?.status === "CheckIn") {
      buttonLabel = "Check-in";
    } else if (event?.status === "CheckedIn") {
      buttonLabel = "Check-in";
      buttonClass = "bg-green-600 text-white";
      showCheckOut = true;
    } else if (event?.status === "BuyTicket") {
      buttonLabel = "Mua vé";
      buttonClass = "bg-yellow-600 text-gray-900";
    }
  } else if (type === "attended") {
    buttonLabel = "Đã tham gia";
    buttonClass = "bg-gray-400 text-gray-800 cursor-default";
  }

  return (
    <div className="border border-gray-200 rounded-lg shadow-sm overflow-hidden bg-white hover:shadow-lg transition duration-200">
      <div
        className="h-32 bg-gray-200 bg-cover bg-center"
        style={{
          backgroundImage: `url(${event?.image || "path/to/event/image.jpg"})`,
        }}
      ></div>
      <div className="p-4">
        <h4 className="font-semibold text-base sm:text-lg mb-2 truncate text-gray-800">
          {event?.title || "Tên sự kiện"}
        </h4>
        <p className="text-xs text-gray-500 mb-1">
          📅 {event?.dateTime || "Thời gian chưa có"}
        </p>
        <p className="text-xs text-gray-500 mb-4">
          📍 {event?.location || "Địa điểm chưa có"}
        </p>

        <div className="flex justify-between items-center text-sm space-x-2">
          <button
            className={`py-2 px-3 rounded text-xs font-medium w-full ${buttonClass} ${
              type !== "attended" && "hover:opacity-90"
            }`}
          >
            {buttonLabel}
          </button>
          {showCheckOut && (
            <button className="py-2 px-3 rounded text-xs font-medium w-full bg-gray-200 text-gray-700 hover:bg-gray-300">
              Check-out
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// --- CÁC TAB CHÍNH ---

const EventsAttendedTab = ({ data = [] }) => (
  <div className="p-4 sm:p-6">
    <h3 className="text-xl font-bold mb-4 text-gray-800">Sự kiện đã tham gia</h3>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {data.length > 0 ? (
        data.map((event, i) => <EventCard key={i} event={event} type="attended" />)
      ) : (
        <p className="text-gray-500 text-sm">Chưa có dữ liệu sự kiện.</p>
      )}
    </div>
  </div>
);

const RegisteredEventsTab = ({ data = [] }) => (
  <div className="p-4 sm:p-6">
    <h3 className="text-xl font-bold mb-4 text-gray-800">Mã điểm danh của tôi</h3>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
      {data.length > 0 ? (
        data.map((event, i) => <EventCard key={i} event={event} type="registered" />)
      ) : (
        <p className="text-gray-500 text-sm">Chưa có sự kiện đăng ký.</p>
      )}
    </div>
  </div>
);

const RewardsTab = ({ currentPoints = 0, maxPoints = 30 }) => (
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
    </div>
  </div>
);

const AccountTab = ({ data = {} }) => {
  const [formData, setFormData] = useState(data);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const InputField = ({ label, name, value, onChange, readOnly = false, type = 'text', placeholder = '' }) => (
  <div className="flex flex-col mb-4">
    <label className="text-sm font-medium text-gray-700 mb-1">{label}</label>
    <Input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      readOnly={readOnly}
      placeholder={placeholder}
      className={readOnly ? "bg-gray-100" : ""}
    />
  </div>
);


  return (
    <div className="p-6 sm:p-8 bg-white">
      <h3 className="text-xl font-bold mb-6 text-gray-800">Thông tin cá nhân</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
        <InputField label="Họ và tên" name="name" value={formData.name}readOnly />
        <InputField label="Mã số sinh viên" name="mssv" value={formData.mssv} readOnly />
        <InputField label="Email" name="email" value={formData.email} type="email" readOnly/>
        <InputField label="Số điện thoại" name="phone" value={formData.phone} readOnly/>
        <InputField label="Khoa" name="faculty" value={formData.faculty} readOnly/>
        <InputField label="Lớp" name="class" value={formData.class}readOnly />
        <InputField label="Ngày sinh" name="dob" value={formData.dob} placeholder="dd/mm/yyyy" readOnly/>
        <InputField label="Giới tính" name="gender" value={formData.gender} readOnly/>
        <div className="md:col-span-2">
          <InputField label="Địa chỉ" name="address" value={formData.address} readOnly/>
        </div>
      </div>

      <div className="mt-8 flex justify-end space-x-4">
        <Link
          to="/change-password"
          className="py-2 px-4 text-sm bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 font-medium transition duration-150"
        >
          Đổi mật khẩu
        </Link>
        <button className="py-2 px-4 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 font-medium transition duration-150">
          Đăng xuất
        </button>
      </div>
    </div>
  );
};

// --- COMPONENT GỐC ---
const tabs = {
  EventsAttended: "Sự kiện đã diễn ra",
  RegisteredEvents: "Mã điểm danh của tôi",
  Rewards: "Điểm thưởng",
  Account: "Tài khoản của tôi",
};

const Profile = () => {
  const [activeTab, setActiveTab] = useState("RegisteredEvents");

  const renderTabContent = () => {
    switch (activeTab) {
      case "EventsAttended":
        return <EventsAttendedTab />;
      case "RegisteredEvents":
        return <RegisteredEventsTab />;
      case "Rewards":
        return <RewardsTab />;
      case "Account":
        return <AccountTab />;
      default:
        return <RegisteredEventsTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto py-0 sm:py-10">
        <UserHeader userData={{}} />
        <div className="bg-white shadow-lg rounded-none sm:rounded-lg mt-0 sm:mt-8">
          <div className="flex border-b border-gray-200 overflow-x-auto whitespace-nowrap">
            {Object.entries(tabs).map(([key, label]) => (
              <button
                key={key}
                className={`flex-shrink-0 px-4 sm:px-6 py-3 font-semibold text-sm sm:text-base transition duration-150 ease-in-out ${
                  activeTab === key
                    ? "border-b-4 border-blue-600 text-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
                onClick={() => setActiveTab(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="tab-content min-h-96">{renderTabContent()}</div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
