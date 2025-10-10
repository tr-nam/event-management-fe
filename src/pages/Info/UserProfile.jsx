import React, { useState } from 'react';
import { Search, Bell, Zap, Camera, Info, Save } from 'lucide-react';

// --- Reusable Header Component (Style based on Header.jsx) ---
const Header = ({ isLoggedIn, userName, avatarUrl }) => {
    const logo = (
        <a href="#" className="text-2xl sm:text-3xl font-extrabold text-blue-500 tracking-wider transition duration-150 hover:text-blue-400">
            ETDC
        </a>
    );

    const PostLoginNav = () => (
        <div className="flex items-center space-x-4 sm:space-x-6">
            <button className="text-gray-600 hover:text-sky-700 transition duration-150 p-2 rounded-full" aria-label="Tìm kiếm">
                <Search size={22} />
            </button>
            <button className="text-gray-600 hover:text-red-500 transition duration-150 p-2 rounded-full relative" aria-label="Cảnh báo">
                <Zap size={22} />
                <span className="absolute top-1 right-1 block h-2 w-2 rounded-full ring-2 ring-white bg-red-500"></span>
            </button>
            <button className="text-gray-600 hover:text-yellow-600 transition duration-150 p-2 rounded-full relative" aria-label="Thông báo">
                <Bell size={22} />
                <span className="absolute top-1 right-1 block h-2 w-2 rounded-full ring-2 ring-white bg-yellow-500"></span>
            </button>
            <button className="flex items-center focus:outline-none" aria-label="Thông tin người dùng">
                <img
                    className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-cover border-2 border-gray-300 hover:border-blue-400 transition duration-150"
                    src={avatarUrl || "https://placehold.co/100x100/3B82F6/FFFFFF?text=AVT"}
                    alt={userName || "Ảnh đại diện"}
                    onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/100x100/3B82F6/FFFFFF?text=AVT"; }}
                />
            </button>
        </div>
    );

    return (
        <header className="sticky top-0 z-10 w-full bg-white shadow-md border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16 sm:h-20">
                    {logo}
                    {isLoggedIn ? <PostLoginNav /> : null}
                </div>
            </div>
        </header>
    );
};

// --- Reusable Footer Component (Style based on Footer.jsx) ---
const Footer = () => {
    return (
        <footer className="w-full bg-gray-800 text-white border-t border-gray-700 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center">
                <div className="text-3xl font-extrabold text-blue-400 tracking-wider mb-3 sm:mb-0">
                    ETDC
                </div>
                <nav className="flex space-x-4 sm:space-x-6 text-sm font-medium">
                    <a href="#" className="hover:text-blue-400 transition duration-150 py-1 px-4 border-r border-gray-600 last:border-r-0">
                        Về chúng tôi
                    </a>
                    <a href="#" className="hover:text-blue-400 transition duration-150 py-1 px-4 border-r border-gray-600 last:border-r-0">
                        Liên hệ
                    </a>
                    <a href="#" className="hover:text-blue-400 transition duration-150 py-1 px-4 last:border-r-0">
                        Hỗ trợ
                    </a>
                </nav>
            </div>
        </footer>
    );
};

// --- Dummy Card Component (Mô phỏng sự kiện) ---
const EventCard = ({ title, date, location, imageUrl }) => (
    <div className="border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition duration-300 bg-white">
        <img 
            className="w-full h-32 object-cover" 
            src={imageUrl} 
            alt={title} 
            onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/400x160/F3F4F6/9CA3AF?text=Event+Image"; }}
        />
        <div className="p-4">
            <h3 className="text-base font-semibold text-gray-800 line-clamp-2">{title}</h3>
            <p className="text-xs text-gray-500 mt-1">
                <span className="font-medium text-red-500">
                    {date}
                </span>
                <span className="block">{location}</span>
            </p>
        </div>
    </div>
);

// --- Nội dung Tab: Thông tin cá nhân ---
const PersonalInfoTab = ({ userData, onSave }) => {
    const [data, setData] = useState(userData);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        // Validation logic here
        onSave(data);
    };

    const fields = [
        { label: "Họ và Tên", name: "fullName", type: "text", value: data.fullName },
        { label: "Mã số sinh viên", name: "mssv", type: "text", value: data.mssv, readOnly: true },
        { label: "Email", name: "email", type: "email", value: data.email },
        { label: "Số điện thoại", name: "phone", type: "tel", value: data.phone },
        { label: "Khoa", name: "department", type: "text", value: data.department },
        { label: "Ngành", name: "major", type: "text", value: data.major },
        { 
            label: "Ngày sinh", 
            name: "dob", 
            type: "text", 
            value: data.dob, 
            placeholder: "dd/mm/yyyy",
            hint: "Click để chọn ngày" // Placeholder cho date picker
        },
    ];

    return (
        <div className="p-6 md:p-8 bg-white rounded-lg shadow-md border-t border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-6 border-b pb-3">Thông tin cá nhân</h2>

            {/* Phần Ảnh đại diện */}
            <div className="flex items-center mb-10 border-b pb-6">
                <div className="relative w-24 h-24 mr-6">
                    <img
                        className="w-full h-full object-cover rounded-full border-4 border-gray-200 shadow-lg"
                        src={data.avatarUrl}
                        alt="Ảnh đại diện"
                        onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/100x100/3B82F6/FFFFFF?text=AVT"; }}
                    />
                    <button 
                        className="absolute bottom-0 right-0 p-2 bg-white rounded-full border border-gray-300 shadow-md text-sky-600 hover:bg-gray-100 transition duration-150"
                        aria-label="Thay đổi ảnh đại diện"
                    >
                        <Camera size={18} />
                    </button>
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">Ảnh đại diện</h3>
                    <p className="text-sm text-gray-500">Thay đổi ảnh đại diện</p>
                </div>
            </div>

            {/* Form Chi tiết */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                {fields.map(field => (
                    <div key={field.name}>
                        <label htmlFor={field.name} className="flex items-center text-sm font-medium text-gray-700 mb-1">
                            {field.label}
                            {field.name === 'mssv' && (
                                <span className="ml-2 text-gray-400" title="Mã số sinh viên không thể thay đổi">
                                    <Info size={14} />
                                </span>
                            )}
                        </label>
                        <input
                            type={field.type}
                            id={field.name}
                            name={field.name}
                            value={field.value}
                            onChange={handleChange}
                            readOnly={field.readOnly}
                            placeholder={field.placeholder}
                            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-150 text-gray-800 ${
                                field.readOnly ? 'bg-gray-100 border-gray-200 cursor-not-allowed' : 'border-gray-300'
                            }`}
                        />
                        {field.hint && <p className="text-xs text-gray-500 mt-1">{field.hint}</p>}
                    </div>
                ))}
                
                {/* Trường Giới tính (Select Box) */}
                <div>
                    <label htmlFor="gender" className="text-sm font-medium text-gray-700 mb-1 block">Giới tính</label>
                    <select
                        id="gender"
                        name="gender"
                        value={data.gender}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-150 text-gray-800 bg-white"
                    >
                        <option value="Nam">Nam</option>
                        <option value="Nữ">Nữ</option>
                        <option value="Khác">Khác</option>
                    </select>
                </div>

                 {/* Trường Địa chỉ */}
                <div className="md:col-span-2">
                    <label htmlFor="address" className="text-sm font-medium text-gray-700 mb-1 block">Địa chỉ</label>
                    <textarea
                        id="address"
                        name="address"
                        rows="3"
                        value={data.address}
                        onChange={handleChange}
                        placeholder="123/45/67 Đường XYZ, Phường ABC, Thành phố DEF..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition duration-150 text-gray-800"
                    ></textarea>
                </div>

            </div>

            {/* Nút Lưu */}
            <div className="mt-10 pt-6 border-t border-gray-200 flex justify-end">
                <button
                    type="button"
                    onClick={handleSave}
                    className="flex items-center py-3 px-6 bg-sky-700 hover:bg-sky-800 text-white font-bold rounded-lg shadow-lg transition duration-150 transform hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-sky-500 focus:ring-opacity-50"
                >
                    <Save size={20} className="mr-2" />
                    Lưu thông tin
                </button>
            </div>
        </div>
    );
};


// --- Component chính của Trang cá nhân ---
const UserProfile = () => {
    // Dữ liệu giả định
    const initialUserData = {
        fullName: "Trần Văn A",
        mssv: "23777XXXXX",
        email: "nguoidung@email.com",
        phone: "+84987654321",
        department: "Công nghệ thông tin",
        major: "UTP",
        dob: "12/03/2000",
        gender: "Nam",
        address: "123/23 Đường Dương Đình Nghệ, Q.Sơn Trà, Đà Nẵng",
        avatarUrl: "https://placehold.co/100x100/3B82F6/FFFFFF?text=AVT"
    };

    const [activeTab, setActiveTab] = useState('profile'); // 'events', 'attendance', 'profile'
    const [userData, setUserData] = useState(initialUserData);

    // Dữ liệu sự kiện giả
    const dummyEvents = [
        { id: 1, title: "Hội thảo công nghệ", date: "09:00 - 11:30 | 25/08/2023", location: "Phòng A101", imageUrl: "https://placehold.co/400x160/F3F4F6/9CA3AF?text=Tech+Conf" },
        { id: 2, title: "English Speaking Workshop", date: "14:00 - 16:00 | 15/07/2023", location: "Hội trường lớn", imageUrl: "https://placehold.co/400x160/D1D5DB/4B5563?text=English+WS" },
        { id: 3, title: "Cuộc thi lập trình", date: "08:00 - 17:00 | 10/06/2023", location: "Phòng máy B205", imageUrl: "https://placehold.co/400x160/E5E7EB/6B7280?text=Coding+Contest" },
    ];
    
    // Hàm lưu thông tin
    const handleSaveProfile = (newData) => {
        setUserData(newData);
        console.log("Thông tin đã được lưu:", newData);
        // Ở đây bạn sẽ gọi API để gửi dữ liệu lên server
    };

    // Hàm render nội dung tab
    const renderTabContent = () => {
        switch (activeTab) {
            case 'events':
                return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6 md:p-8 bg-white rounded-lg shadow-md border-t border-gray-200">
                        <h2 className="col-span-full text-xl font-bold text-gray-900 mb-4">Sự kiện đã tham gia</h2>
                        {dummyEvents.map(event => <EventCard key={event.id} {...event} />)}
                        <button className="col-span-full mt-4 py-2 px-4 bg-sky-100 text-sky-700 font-semibold rounded-lg hover:bg-sky-200 transition">
                            Xem thêm sự kiện
                        </button>
                    </div>
                );
            case 'attendance':
                return (
                    <div className="p-6 md:p-8 bg-white rounded-lg shadow-md border-t border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Mã điểm danh của tôi</h2>
                        <p className="text-gray-600">Nội dung chi tiết về các lần điểm danh và điểm tích lũy sẽ hiển thị tại đây.</p>
                        {/* Placeholder cho danh sách điểm danh */}
                    </div>
                );
            case 'profile':
            default:
                return <PersonalInfoTab userData={userData} onSave={handleSaveProfile} />;
        }
    };

    // Danh sách các tab
    const tabs = [
        { id: 'events', label: 'Sự kiện đã điền ra' },
        { id: 'attendance', label: 'Mối điểm danh của tôi' },
        { id: 'profile', label: 'Thông tin cá nhân' },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-gray-100 font-sans">
            <Header isLoggedIn={true} userName={userData.fullName} avatarUrl={userData.avatarUrl} />

            <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
                
                {/* Khối Thông tin Tóm tắt */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center bg-white p-6 rounded-xl shadow-lg mb-8">
                    <img
                        className="w-24 h-24 rounded-full object-cover border-4 border-sky-400 mb-4 sm:mb-0 sm:mr-6"
                        src={userData.avatarUrl}
                        alt="Ảnh đại diện lớn"
                        onError={(e) => { e.target.onerror = null; e.target.src = "https://placehold.co/100x100/3B82F6/FFFFFF?text=AVT"; }}
                    />
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">{userData.fullName}</h1>
                        <p className="text-base text-gray-500 mt-1">MSSV: {userData.mssv}</p>
                    </div>
                </div>

                {/* Khối Tabs */}
                <div className="mb-6">
                    <div className="flex overflow-x-auto border-b border-gray-300">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`
                                    py-3 px-6 text-sm sm:text-base font-semibold transition duration-150 whitespace-nowrap
                                    ${activeTab === tab.id
                                        ? 'border-b-4 border-sky-600 text-sky-700'
                                        : 'text-gray-600 hover:text-gray-800 hover:border-b-2 hover:border-gray-400'
                                    }
                                `}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Nội dung Tab */}
                <div className="mt-4">
                    {renderTabContent()}
                </div>

            </main>

            
        </div>
    );
};

export default UserProfile;
