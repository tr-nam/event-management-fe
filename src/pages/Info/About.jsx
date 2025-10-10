import React, { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import {
  Calendar,
  Users,
  Briefcase,
  Target,
  TrendingUp,
  Handshake,
} from "lucide-react";

/* ---------------------- 🔹 Component: Thẻ thống kê ---------------------- */
const StatCard = ({ icon, number, title, color }) => (
  <div
    data-aos="fade-up"
    data-aos-delay="100"
    className={`bg-white p-6 rounded-xl shadow-lg border-t-4 border-${color}-500 transition duration-300 hover:shadow-xl`}
  >
    {icon}
    <p className="text-4xl font-bold text-gray-900 mt-3">{number}</p>
    <p className="text-gray-500 mt-1">{title}</p>
  </div>
);

/* ---------------------- 🔹 Component: Hero Section ---------------------- */
const HeroSection = () => (
  <section
    className="text-center py-12 bg-white rounded-2xl shadow-xl border border-gray-100"
    data-aos="fade-up"
  >
    <h1 className="text-5xl font-extrabold text-gray-900 mb-4">
      Chào mừng đến với <span className="text-sky-600">ETDC</span>
    </h1>
    <p className="text-xl text-gray-600 max-w-3xl mx-auto">
      Nền tảng kết nối cộng đồng sinh viên, giảng viên và doanh nghiệp thông qua
      các hoạt động và sự kiện đổi mới sáng tạo, công nghệ và phát triển nghề
      nghiệp.
    </p>
    <div className="mt-8" data-aos="zoom-in" data-aos-delay="200">
      <img
        src="https://placehold.co/1200x300/F0F9FF/0284C7?text=OUR+MISSION"
        alt="Hình ảnh cộng đồng"
        className="rounded-lg shadow-lg w-full max-h-72 object-cover mx-auto"
      />
    </div>
  </section>
);

/* ---------------------- 🔹 Component: Mission Section ---------------------- */
const MissionSection = () => (
  <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
    <div
      className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-sky-600"
      data-aos="fade-right"
    >
      <Target size={36} className="text-sky-600 mb-3" />
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Sứ Mệnh</h2>
      <p className="text-gray-600">
        Cung cấp không gian số hóa để quản lý và tổ chức các sự kiện học thuật,
        kỹ thuật và văn hóa, thúc đẩy sự tham gia và học hỏi liên tục.
      </p>
    </div>
    <div
      className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-indigo-600"
      data-aos="fade-up"
    >
      <TrendingUp size={36} className="text-indigo-600 mb-3" />
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Tầm Nhìn</h2>
      <p className="text-gray-600">
        Trở thành nền tảng sự kiện hàng đầu, kết nối 100% sinh viên với cơ hội
        phát triển chuyên môn và cá nhân.
      </p>
    </div>
    <div
      className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-green-600"
      data-aos="fade-left"
    >
      <Handshake size={36} className="text-green-600 mb-3" />
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Giá Trị Cốt Lõi</h2>
      <p className="text-gray-600">
        Minh bạch, sáng tạo và cộng tác. Chúng tôi đề cao tính trung thực và
        tinh thần hỗ trợ lẫn nhau.
      </p>
    </div>
  </section>
);

/* ---------------------- 🔹 Component: Stats Section ---------------------- */
const StatsSection = () => (
  <section className="pt-8" data-aos="fade-up">
    <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
      ETDC trong con số
    </h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        icon={<Users size={32} className="text-sky-500" />}
        number="5,000+"
        title="Người dùng hoạt động"
        color="sky"
      />
      <StatCard
        icon={<Calendar size={32} className="text-red-500" />}
        number="150+"
        title="Sự kiện hàng năm"
        color="red"
      />
      <StatCard
        icon={<Briefcase size={32} className="text-purple-500" />}
        number="40+"
        title="Đối tác doanh nghiệp"
        color="purple"
      />
      <StatCard
        icon={<Handshake size={32} className="text-yellow-500" />}
        number="95%"
        title="Tỷ lệ hài lòng"
        color="yellow"
      />
    </div>
  </section>
);

/* ---------------------- 🔹 Component: Team Section ---------------------- */
const TeamSection = () => {
  const teamMembers = [
    {
      name: "Trần Y Nam",
      role: "Trưởng ban Tổ chức",
      img: "https://chupanhthe.vn/img/Chup-anh-the-theo-tieu-chuan-chan-dung.jpg",
      expertise: "Phát triển Cộng đồng",
    },
    {
      name: "Nguyễn Văn Đài",
      role: "Phụ trách Công nghệ",
      img: "https://chupanhthe.vn/img/Chup-anh-the-theo-tieu-chuan-chan-dung.jpg",
      expertise: "Quản lý Hệ thống",
    },
    {
      name: "Đỗ Đức Anh",
      role: "Truyền thông & PR",
      img: "https://chupanhthe.vn/img/Chup-anh-the-theo-tieu-chuan-chan-dung.jpg",
      expertise: "Marketing Sự kiện",
    },
    {
      name: "Lê Hồng Sơn",
      role: "Truyền thông & PR",
      img: "https://chupanhthe.vn/img/Chup-anh-the-theo-tieu-chuan-chan-dung.jpg",
      expertise: "Marketing Sự kiện",
    },
  ];

  return (
    <section className="pt-8" data-aos="fade-up">
      <h2 className="text-3xl font-bold text-gray-900 text-center mb-10">
        Đội ngũ Tổ chức
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {teamMembers.map((m, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-xl shadow-lg text-center transition duration-300 hover:shadow-2xl"
            data-aos="zoom-in"
            data-aos-delay={i * 100}
          >
            <img
              src={m.img}
              alt={m.name}
              className="w-28 h-28 object-cover rounded-full mx-auto mb-4 border-4 border-sky-200"
            />
            <h3 className="text-xl font-bold text-gray-900">{m.name}</h3>
            <p className="text-sky-600 font-medium mb-2">{m.role}</p>
            <p className="text-sm text-gray-500">Chuyên môn: {m.expertise}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

/* ---------------------- 🔹 Component Chính: AboutView ---------------------- */
const AboutView = () => {
  useEffect(() => {
  AOS.init({
    duration: 1000, 
    once: false,  
      offset: 300,    
  });
   AOS.refresh(); 
  window.scrollTo(0, 0);
}, []);

  return (
    <div className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 space-y-12">
      <HeroSection />
      <MissionSection />
      <StatsSection />
      <TeamSection />
    </div>
  );
};

export default AboutView;
