import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, HelpCircle, ChevronDown, MessageSquare, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";

// 🔹 Component câu hỏi thường gặp
const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      viewport={{ once: true }}
      className="border-b border-gray-200 bg-white rounded-lg overflow-hidden"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex justify-between items-center w-full py-4 px-3 sm:px-4 text-left hover:bg-sky-50 transition"
      >
        <span className="text-lg font-semibold text-gray-800 flex items-center">
          <HelpCircle size={20} className="text-sky-500 mr-3 flex-shrink-0" />
          {question}
        </span>
        <ChevronDown
          size={20}
          className={`text-gray-500 transform transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={isOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="pl-9 pr-3 pb-4 text-gray-600 text-base leading-relaxed"
      >
        {answer}
      </motion.div>
    </motion.div>
  );
};

// 🔹 Trang Trung tâm hỗ trợ
const SupportView = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const faqData = useMemo(
    () => [
      { q: "Làm thế nào để tôi đăng ký tham gia một sự kiện?", a: "Bạn chỉ cần truy cập trang chi tiết sự kiện, nhấn 'Đăng ký ngay', và đảm bảo đã đăng nhập." },
      { q: "Tôi có thể hủy đăng ký sự kiện được không?", a: "Có, bạn có thể hủy đăng ký bất cứ lúc nào trước khi sự kiện bắt đầu." },
      { q: "Tôi nên làm gì nếu không nhận được email xác nhận đăng ký?", a: "Hãy kiểm tra thư mục Spam. Nếu vẫn không có, hãy liên hệ bộ phận hỗ trợ với thông tin đăng ký của bạn." },
      { q: "ETDC có cung cấp chứng chỉ tham gia sự kiện không?", a: "Tùy vào loại sự kiện — các hội thảo hoặc khóa học chuyên sâu thường có chứng chỉ." },
      { q: "Làm thế nào để đề xuất tổ chức một sự kiện mới trên ETDC?", a: "Vui lòng liên hệ bộ phận Quản lý Cộng đồng qua trang 'Liên hệ' để được hướng dẫn chi tiết." },
    ],
    []
  );

  const filteredFaqs = useMemo(() => {
    if (!searchTerm) return faqData;
    const lower = searchTerm.toLowerCase();
    return faqData.filter(
      (f) => f.q.toLowerCase().includes(lower) || f.a.toLowerCase().includes(lower)
    );
  }, [searchTerm, faqData]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">

      {/* 🌟 Hero */}
      <motion.section
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center py-10 bg-gradient-to-r from-sky-300 to-sky-500 rounded-2xl shadow-2xl text-black"
      >
        <h1 className="text-4xl sm:text-5xl font-extrabold mb-3">Trung Tâm Hỗ Trợ</h1>
        <p className="text-lg max-w-3xl mx-auto mb-6 opacity-90">
          Tìm câu trả lời cho thắc mắc của bạn hoặc gửi yêu cầu hỗ trợ trực tiếp.
        </p>
        <div className="max-w-lg mx-auto relative">
          <Search
            size={20}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            placeholder="🔍 Tìm kiếm câu hỏi..."
            className="w-full py-3 pl-12 pr-4 text-gray-800 rounded-full shadow-lg focus:ring-4 focus:ring-sky-200 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </motion.section>

      {/* 💬 FAQ */}
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="bg-white p-6 sm:p-10 rounded-2xl shadow-2xl border border-gray-100"
      >
        <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b pb-3">
          Câu Hỏi Thường Gặp ({filteredFaqs.length})
        </h2>
        <div className="space-y-4">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((item, idx) => (
              <FAQItem key={idx} question={item.q} answer={item.a} />
            ))
          ) : (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-lg text-gray-500 py-10"
            >
              Không tìm thấy câu hỏi phù hợp với từ khóa{" "}
              <span className="font-semibold text-red-500">“{searchTerm}”</span>.
            </motion.p>
          )}
        </div>
      </motion.section>

      {/* 📞 Liên hệ */}
      <motion.section
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center py-10 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border border-gray-200 shadow-lg"
      >
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Cần hỗ trợ thêm?</h2>
        <p className="text-gray-600 mb-6 max-w-xl mx-auto">
          Nếu bạn không tìm thấy câu trả lời phù hợp, vui lòng liên hệ đội ngũ hỗ trợ của chúng tôi.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/contact")}
            className="flex items-center justify-center bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-6 rounded-lg shadow-md"
          >
            <MessageSquare size={20} className="mr-2" /> Gửi yêu cầu hỗ trợ
          </motion.button>
          <motion.a
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            href="tel:+84123456789"
            className="flex items-center justify-center border border-sky-600 text-sky-600 hover:bg-sky-50 font-bold py-3 px-6 rounded-lg shadow-md"
          >
            <Phone size={20} className="mr-2" /> Gọi điện trực tiếp
          </motion.a>
        </div>
      </motion.section>
    </main>
  );
};

export default SupportView;
