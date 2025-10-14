// src/pages/Info/Profile.jsx
import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeft, LogOut, User, Calendar, CheckSquare } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/Auth/auth"; // đảm bảo api có các hàm bên dưới

// ---------------------- Reusable small components ----------------------
const Avatar = ({ src, name }) => (
  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full mx-auto mb-4 bg-gray-300 relative overflow-hidden border-4 border-white shadow-lg">
    <img src={src || "https://via.placeholder.com/150"} alt={name || "Người dùng"} className="w-full h-full object-cover" />
    <div className="absolute bottom-0 right-0 bg-white p-1 rounded-full border border-gray-200 text-sm">📸</div>
  </div>
);

const Spinner = ({ className = "w-6 h-6 animate-spin" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
    <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

// ---------------------- Event card ----------------------
const EventCard = ({ event, type, onAction }) => {
  const { title, dateTime, location, image, status } = event || {};
  let label = "Chi tiết";
  let btnCls = "bg-blue-600 text-white";

  if (type === "registered") {
    if (status === "CheckIn") label = "Check-in";
    else if (status === "CheckedIn") { label = "Checked-in"; btnCls = "bg-green-600 text-white"; }
    else if (status === "BuyTicket") { label = "Mua vé"; btnCls = "bg-yellow-500 text-gray-900"; }
  } else if (type === "attended") {
    label = "Đã tham gia";
    btnCls = "bg-gray-200 text-gray-700 cursor-default";
  }

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition">
      <div className="h-32 bg-gray-200 bg-cover bg-center" style={{ backgroundImage: `url(${image || "https://via.placeholder.com/300x150"})` }} />
      <div className="p-4">
        <h4 className="font-semibold text-base sm:text-lg mb-1 truncate text-gray-800">{title || "Tên sự kiện"}</h4>
        <p className="text-xs text-gray-500">📅 {dateTime || "Chưa có"}</p>
        <p className="text-xs text-gray-500 mb-3">📍 {location || "Chưa có"}</p>
        <div className="flex gap-2">
          <button
            onClick={() => onAction?.(event)}
            className={`flex-1 py-2 px-3 rounded text-xs font-medium ${btnCls} ${type !== "attended" ? "hover:opacity-95" : ""}`}
          >
            {label}
          </button>
        </div>
      </div>
    </div>
  );
};

// ---------------------- Tabs ----------------------
const EventsAttendedTab = ({ data = [] }) => (
  <div className="p-4 sm:p-6">
    <h3 className="text-xl font-bold mb-4 text-gray-800">Sự kiện đã tham gia</h3>
    {data.length === 0 ? (
      <div className="py-8 text-center text-gray-500">Bạn chưa tham gia sự kiện nào.</div>
    ) : (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {data.map((ev) => <EventCard key={ev.id || ev._id} event={ev} type="attended" />)}
      </div>
    )}
  </div>
);

const RegisteredEventsTab = ({ data = [], onAction }) => (
  <div className="p-4 sm:p-6">
    <h3 className="text-xl font-bold mb-4 text-gray-800">Mã điểm danh của tôi</h3>
    {data.length === 0 ? (
      <div className="py-8 text-center text-gray-500">Bạn chưa đăng ký sự kiện nào.</div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {data.map((ev) => <EventCard key={ev.id || ev._id} event={ev} type="registered" onAction={onAction} />)}
      </div>
    )}
  </div>
);

const RewardsTab = ({ currentPoints = 0, maxPoints = 30 }) => {
  const percent = Math.min(100, Math.round((currentPoints / maxPoints) * 100));
  return (
    <div className="p-6 sm:p-8 bg-white">
      <div className="flex justify-between items-start border-b pb-4 mb-6">
        <h3 className="text-xl font-bold text-gray-800">Danh sách quà tặng</h3>
        <button className="text-sm text-blue-600 hover:underline">Xem tất cả</button>
      </div>

      <div className="text-center p-6 sm:p-10 border border-blue-200 rounded-xl bg-blue-50 shadow-inner">
        <p className="text-base sm:text-lg text-blue-700 mb-2">Điểm thưởng của tôi</p>
        <h3 className="text-5xl sm:text-6xl font-extrabold text-blue-600">{currentPoints}/<span className="text-gray-400">{maxPoints}</span></h3>

        <div className="w-full bg-gray-200 h-3 rounded-full mt-6">
          <div className="h-3 bg-blue-600 rounded-full transition-all" style={{ width: `${percent}%` }} />
        </div>
        <p className="text-sm text-gray-500 mt-3">{percent}% đạt đến quà tiếp theo</p>
      </div>
    </div>
  );
};

// ---------------------- Account tab (editable view disabled) ----------------------
const AccountTab = ({ data, onLogout }) => {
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
        name: data.full_name || "",
        mssv: data.student_id || "",
        email: data.email || "",
        phone: data.phone || "",
        faculty: data.faculty?.faculty_name || "",
        class: data.class?.class_name || "",
        dob: data.date_of_birth || "",
        gender: data.gender || "",
        address: data.address || "",
      });
    }
  }, [data]);

  const InputField = ({ label, value }) => (
    <div className="flex flex-col mb-4">
      <label className="text-sm font-medium text-gray-700 mb-1">{label}</label>
      <Input value={value} readOnly className="bg-gray-100" />
    </div>
  );

  return (
    <div className="p-6 sm:p-8 bg-white">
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
        <div className="md:col-span-2"><InputField label="Địa chỉ" value={formData.address} /></div>
      </div>

      
    </div>
  );
};

// ---------------------- Main Profile component ----------------------
const tabs = {
  EventsAttended: "Sự kiện đã diễn ra",
  RegisteredEvents: "Mã điểm danh của tôi",
  Rewards: "Điểm thưởng",
  Account: "Tài khoản của tôi",
};

const Profile = () => {
  const navigate = useNavigate();

  // state
  const [activeTab, setActiveTab] = useState("RegisteredEvents");
  const [userData, setUserData] = useState(null);
  const [eventsAttended, setEventsAttended] = useState([]);
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [points, setPoints] = useState(0);

  const [loading, setLoading] = useState(true);
  const [loadingAction, setLoadingAction] = useState(false);

  // fetch function
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const profileRes = await api.getProfile(); // { success, data }
      if (!profileRes?.success) {
        toast.error(profileRes?.message || "Không thể tải thông tin người dùng.");
        setLoading(false);
        return;
      }
      setUserData(profileRes.data);

      // optional: fetch other data if api provides
      try {
        const [attRes, regRes, ptsRes] = await Promise.allSettled([
          api.getEventsAttended?.() || Promise.resolve({ success: true, data: [] }),
          api.getRegisteredEvents?.() || Promise.resolve({ success: true, data: [] }),
          api.getPoints?.() || Promise.resolve({ success: true, data: { points: 0 } }),
        ]);

        if (attRes.status === "fulfilled" && attRes.value?.success) setEventsAttended(attRes.value.data || []);
        if (regRes.status === "fulfilled" && regRes.value?.success) setRegisteredEvents(regRes.value.data || []);
        if (ptsRes.status === "fulfilled" && ptsRes.value?.success) {
          const p = ptsRes.value.data?.points ?? ptsRes.value.data ?? 0;
          setPoints(Number(p));
        }
      } catch (innerErr) {
        // non-fatal
        console.warn("fetch extra data err", innerErr);
      }
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi tải dữ liệu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // logout handler
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    toast.success("Đã đăng xuất");
    navigate("/login");
  };

  // example of action on registered event (check-in / buy ticket)
  const handleEventAction = async (event) => {
    if (!event) return;
    setLoadingAction(true);
    try {
      // giả sử api.changeEventAction exists. Bạn có thể chỉnh tên hàm phù hợp.
      const res = await api.performEventAction?.(event.id) || { success: true, message: "Thao tác hoàn tất" };
      if (res?.success) {
        toast.success(res.message || "Thao tác thành công");
        // refresh events
        await fetchAll();
      } else {
        toast.error(res?.message || "Thao tác thất bại");
      }
    } catch (err) {
      console.error(err);
      const m = err?.response?.data?.message || "Không thể thực hiện thao tác";
      toast.error(m);
    } finally {
      setLoadingAction(false);
    }
  };

  // render content
  const renderTabContent = () => {
    switch (activeTab) {
      case "EventsAttended": return <EventsAttendedTab data={eventsAttended} />;
      case "RegisteredEvents": return <RegisteredEventsTab data={registeredEvents} onAction={handleEventAction} />;
      case "Rewards": return <RewardsTab currentPoints={points} maxPoints={30} />;
      case "Account": return <AccountTab data={userData} onLogout={handleLogout} />;
      default: return <RegisteredEventsTab data={registeredEvents} onAction={handleEventAction} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto py-8 sm:py-12 px-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Spinner className="w-8 h-8 text-sky-600" />
            <span className="ml-3 text-gray-600">Đang tải thông tin người dùng...</span>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-6 sm:p-8 text-center">
                <Avatar src={userData?.avatar_url} name={userData?.full_name} />
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{userData?.full_name || "Người dùng"}</h2>
                <p className="text-sm sm:text-base text-gray-500">MSSV: {userData?.student_id || "—"}</p>
              </div>

              <div className="bg-white border-t border-gray-200">
                <div className="flex border-b border-gray-200 overflow-x-auto whitespace-nowrap">
                  {Object.entries(tabs).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setActiveTab(key)}
                      className={`flex-shrink-0 px-4 sm:px-6 py-3 font-semibold text-sm sm:text-base transition duration-150 ease-in-out ${
                        activeTab === key ? "border-b-4 border-blue-600 text-blue-600" : "text-gray-500 hover:text-gray-700"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="tab-content min-h-[320px]">{renderTabContent()}</div>
              </div>
            </div>

            {/* small action bar */}
            <div className="mt-6 flex justify-between items-center gap-4">
              <div className="text-sm text-gray-600 flex items-center gap-3">
                <User size={16} /> <span>{userData?.email}</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => { setActiveTab("RegisteredEvents"); }}
                  className="py-2 px-3 rounded-md bg-sky-600 text-white hover:bg-sky-700"
                >
                  <Calendar size={16} className="inline mr-2" /> Lịch sử
                </button>

                <button
                  onClick={() => handleLogout()}
                  className="py-2 px-3 rounded-md bg-red-600 text-white hover:bg-red-700 flex items-center gap-2"
                >
                  <LogOut size={16} /> Đăng xuất
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;
