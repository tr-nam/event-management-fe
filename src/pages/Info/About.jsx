import React, { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import {
  Users,
  Calendar,
  Briefcase,
  Handshake,
  Target,
  TrendingUp,
} from "lucide-react";
import "swiper/css";

/* 🔹 Thẻ thống kê */
const StatCard = ({ icon, number, title, borderColor }) => (
  <div
    data-aos="fade-up"
    className={`bg-white p-6 rounded-xl shadow-lg border-t-4 ${borderColor} transition duration-300 hover:shadow-xl`}
  >
    {icon}
    <p className="text-4xl font-bold text-gray-900 mt-3">{number}</p>
    <p className="text-gray-500 mt-1">{title}</p>
  </div>
);

/* 🔹 Hero Section */
const HeroSection = () => (
  <section
    className="relative text-center py-20 bg-gradient-to-b from-sky-100 to-white rounded-2xl shadow-lg overflow-hidden"
    data-aos="fade-up"
  >
    <img
      src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1600&q=80"
      alt="Students Collaboration"
      className="absolute inset-0 w-full h-full object-cover opacity-20"
    />
    <div className="relative z-10 px-4">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
        Chào mừng đến với{" "}
        <span className="text-sky-600 drop-shadow">ETDC</span>
      </h1>
      <p className="text-lg sm:text-xl text-gray-700 max-w-3xl mx-auto mb-6">
        Kết nối – Học hỏi – Phát triển. Cộng đồng sinh viên và doanh nghiệp cùng
        nhau xây dựng tương lai đổi mới sáng tạo.
      </p>
      <a
        href="#about"
        className="inline-block bg-sky-600 hover:bg-sky-700 text-white font-semibold py-3 px-6 rounded-full transition"
      >
        Tìm hiểu thêm
      </a>
    </div>
  </section>
);

/* 🔹 Mission Section */
const MissionSection = () => (
  <section id="about" className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
    <div
      className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-sky-600"
      data-aos="fade-right"
    >
      <Target size={36} className="text-sky-600 mb-3" />
      <h2 className="text-2xl font-bold mb-2">Sứ Mệnh</h2>
      <p className="text-gray-600">
        Xây dựng môi trường kết nối sinh viên, giảng viên và doanh nghiệp thông
        qua các hoạt động học thuật và nghề nghiệp.
      </p>
    </div>
    <div
      className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-indigo-600"
      data-aos="fade-up"
    >
      <TrendingUp size={36} className="text-indigo-600 mb-3" />
      <h2 className="text-2xl font-bold mb-2">Tầm Nhìn</h2>
      <p className="text-gray-600">
        Trở thành nền tảng hàng đầu giúp sinh viên phát triển năng lực, kỹ năng
        và cơ hội nghề nghiệp.
      </p>
    </div>
    <div
      className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-blue-600"
      data-aos="fade-left"
    >
      <Handshake size={36} className="text-blue-600 mb-3" />
      <h2 className="text-2xl font-bold mb-2">Giá Trị Cốt Lõi</h2>
      <p className="text-gray-600">
        Sáng tạo – Hợp tác – Trách nhiệm. Chúng tôi cùng nhau lan tỏa giá trị
        tích cực trong cộng đồng.
      </p>
    </div>
  </section>
);

/* 🔹 Stats Section */
const StatsSection = () => (
  <section className="pt-12" data-aos="fade-up">
    <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
      ETDC trong con số
    </h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        icon={<Users size={32} className="text-sky-500" />}
        number="5,000+"
        title="Sinh viên tham gia"
        borderColor="border-sky-500"
      />
      <StatCard
        icon={<Calendar size={32} className="text-indigo-500" />}
        number="200+"
        title="Sự kiện mỗi năm"
        borderColor="border-indigo-500"
      />
      <StatCard
        icon={<Briefcase size={32} className="text-blue-500" />}
        number="60+"
        title="Đối tác doanh nghiệp"
        borderColor="border-blue-500"
      />
      <StatCard
        icon={<Handshake size={32} className="text-cyan-500" />}
        number="98%"
        title="Mức độ hài lòng"
        borderColor="border-cyan-500"
      />
    </div>
  </section>
);

/* 🔹 Partners Section */
const PartnersSection = () => {
  const partners = [
    "https://upload.wikimedia.org/wikipedia/commons/4/4a/Microsoft_logo.svg",
    "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg",
    "https://upload.wikimedia.org/wikipedia/commons/0/08/Google_Logo.svg",
    "https://upload.wikimedia.org/wikipedia/commons/1/19/Meta_logo.svg",
    "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg",
  ];
  return (
    <section className="pt-12" data-aos="fade-up">
      <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
        Đối tác đồng hành
      </h2>
      <Swiper
        modules={[Autoplay]}
        slidesPerView={2}
        spaceBetween={20}
        autoplay={{ delay: 2000, disableOnInteraction: false }}
        breakpoints={{
          640: { slidesPerView: 3 },
          1024: { slidesPerView: 5 },
        }}
      >
        {partners.map((logo, i) => (
          <SwiperSlide key={i} className="flex justify-center">
            <img
              src={logo}
              alt={`Đối tác ${i + 1}`}
              className="h-12 grayscale hover:grayscale-0 transition"
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};

/* 🔹 Team Section */
const TeamSection = () => {
  const team = [
    {
      name: "Trần Y Nam",
      role: "Trưởng Ban Tổ chức",
      img: "https://chupanhthe.vn/img/Chup-anh-the-theo-tieu-chuan-chan-dung.jpg",
    },
    {
      name: "Nguyễn Văn Đài",
      role: "Phụ trách Công nghệ",
      img: "https://chupanhthe.vn/img/Chup-anh-the-theo-tieu-chuan-chan-dung.jpg",
    },
    {
      name: "Đỗ Đức Anh",
      role: "Truyền thông & PR",
      img: "https://chupanhthe.vn/img/Chup-anh-the-theo-tieu-chuan-chan-dung.jpg",
    },
    {
      name: "Lê Hồng Sơn",
      role: "Marketing Sự kiện",
      img: "https://chupanhthe.vn/img/Chup-anh-the-theo-tieu-chuan-chan-dung.jpg",
    },
  ];
  return (
    <section className="pt-12" data-aos="fade-up">
      <h2 className="text-3xl font-bold text-gray-900 text-center mb-10">
        Đội ngũ tổ chức
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        {team.map((m, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-xl shadow-lg text-center hover:shadow-2xl transition"
          >
            <img
              src={m.img}
              alt={m.name}
              className="w-28 h-28 object-cover rounded-full mx-auto mb-4 border-4 border-sky-200"
            />
            <h3 className="text-xl font-bold text-gray-900">{m.name}</h3>
            <p className="text-sky-600 font-medium">{m.role}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

/* 🔹 School Section (Giới thiệu TDC) */
const SchoolSection = () => (
  <section className="pt-12" data-aos="fade-up">
    <h2 className="text-3xl font-bold text-gray-900 text-center mb-6">
      Trường Cao đẳng Công nghệ Thủ Đức (TDC)
    </h2>
    <div className="bg-white rounded-xl shadow-lg p-6 md:p-10 text-center">
      <img
        src="https://tdc.edu.vn/uploads/slide/1.2024/banner_tdc_2024.jpg"
        alt="Cao đẳng Công nghệ Thủ Đức"
        className="w-full h-64 object-cover rounded-lg mb-6"
      />
      <p className="text-gray-600 leading-relaxed max-w-3xl mx-auto">
        Trường Cao đẳng Công nghệ Thủ Đức (TDC) là cơ sở giáo dục công lập trực thuộc
        Ủy ban nhân dân Thành phố Hồ Chí Minh. Với hơn 40 năm hình thành và phát triển,
        TDC không ngừng đổi mới chương trình đào tạo, hướng đến mục tiêu “Đào tạo gắn với
        nhu cầu doanh nghiệp”, góp phần cung ứng nguồn nhân lực chất lượng cao cho xã hội.
      </p>
      <p className="text-gray-600 mt-3 max-w-3xl mx-auto">
        Với môi trường học tập năng động, cơ sở vật chất hiện đại và đội ngũ giảng viên
        tâm huyết, TDC là nơi ươm mầm cho những ý tưởng sáng tạo và các hoạt động sinh viên
        phong phú – trong đó có hệ thống tổ chức sự kiện trực tuyến mà bạn đang trải nghiệm.
      </p>
      <p className="mt-4">
        🌐{" "}
        <a
          href="https://tdc.edu.vn"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sky-600 hover:underline"
        >
          https://tdc.edu.vn
        </a>
      </p>
    </div>
  </section>
);

/* 🔹 Trang chính */
const AboutView = () => {
  useEffect(() => {
    AOS.init({ duration: 800, once: false, offset: 200 });
  }, []);

  return (
    <div className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      <HeroSection />
      <MissionSection />
      <StatsSection />
      <PartnersSection />
      <TeamSection />
      <SchoolSection />
    </div>
  );
};

export default AboutView;
