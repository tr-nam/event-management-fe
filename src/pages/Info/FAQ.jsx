import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Search,
  HelpCircle,
  ChevronDown,
  MessageSquare,
  Phone,
  School,
  Info,
} from "lucide-react";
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
      className="bg-white border border-sky-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex justify-between items-center w-full py-4 px-4 text-left hover:bg-sky-50 transition"
      >
        <span className="text-base sm:text-lg font-semibold text-gray-800 flex items-center">
          <HelpCircle
            size={20}
            className="text-sky-500 mr-3 flex-shrink-0"
          />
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
        animate={
          isOpen
            ? { height: "auto", opacity: 1 }
            : { height: 0, opacity: 0 }
        }
        transition={{ duration: 0.4 }}
        className="px-4 pb-4 text-gray-600 text-base leading-relaxed"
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
      {
        q: "Làm thế nào để tôi đăng ký tham gia một sự kiện?",
        a: "Bạn chỉ cần truy cập trang chi tiết sự kiện, chọn 'Đăng ký ngay'. Nếu sự kiện có nhiều phiên (session), bạn có thể chọn các phiên muốn tham gia và xác nhận. Hãy đảm bảo bạn đã đăng nhập.",
      },
      {
        q: "Tôi quên mật khẩu, làm thế nào để lấy lại?",
        a: "Bạn có thể nhấn vào 'Quên mật khẩu' tại trang đăng nhập. Hệ thống sẽ gửi một link khôi phục về email sinh viên (MSSV@student.tdc.edu.vn) đã đăng ký của bạn.",
      },
      {
        q: "Tôi cần làm gì để check-in khi đến sự kiện?",
        a: "Khi đăng ký thành công, bạn sẽ nhận được một mã QR trong email và trong mục 'Sự kiện của tôi'. Vui lòng chuẩn bị mã QR này trên điện thoại để Ban Tổ Chức quét mã khi bạn vào cổng.",
      },
      
      {
        q: "Tham gia sự kiện có được cộng điểm rèn luyện không?",
        a: "Có. Hầu hết các sự kiện học thuật và kỹ năng do trường tổ chức đều được cộng điểm rèn luyện. Số điểm sẽ được tự động cập nhật vào hệ thống sau khi sự kiện kết thúc và bạn đã check-in thành công.",
      },
      {
        q: "ETDC có cấp chứng nhận tham gia sự kiện không?",
        a: "Tùy vào sự kiện. Các sự kiện học thuật, hội thảo hoặc khóa đào tạo chuyên đề thường sẽ có cấp chứng nhận. Thông tin này sẽ được ghi rõ trong phần mô tả của sự kiện.",
      },
      {
        q: "Khi nào tôi nhận được giấy chứng nhận (e-certificate)?",
        a: "Đối với các sự kiện có cấp chứng nhận, bạn sẽ nhận được bản điện tử (e-certificate) qua email trong vòng 5-7 ngày làm việc sau khi sự kiện kết thúc.",
      },
      {
        q: "Tôi có thể liên hệ trực tiếp với Ban Tổ Chức ở đâu?",
        a: "Bạn có thể đến trực tiếp tại Phòng Công tác sinh viên – Trường CĐ Công nghệ Thủ Đức (53 Võ Văn Ngân, TP.Thủ Đức, TP.HCM) hoặc gửi tin nhắn qua trang Liên hệ.",
      },
    ],
    []
  );

  const filteredFaqs = useMemo(() => {
    if (!searchTerm) return faqData;
    const lower = searchTerm.toLowerCase();
    return faqData.filter(
      (f) =>
        f.q.toLowerCase().includes(lower) ||
        f.a.toLowerCase().includes(lower)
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
        className="text-center py-10 bg-gradient-to-r from-sky-400 to-sky-300 rounded-2xl shadow-2xl text-white relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.tdc.edu.vn/images/logo.png')] bg-no-repeat bg-center" />
        <div className="relative z-10">
          <School className="mx-auto mb-3" size={42} />
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-3 drop-shadow">
            Trung Tâm Hỗ Trợ ETDC
          </h1>
          <p className="text-lg max-w-3xl mx-auto mb-6 opacity-90">
            Nơi sinh viên và giảng viên Trường Cao đẳng Công nghệ Thủ Đức có thể tìm kiếm trợ giúp và thông tin về các sự kiện, khóa học, và hệ thống ETDC.
          </p>

          <div className="max-w-lg mx-auto relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              placeholder=" Tìm kiếm câu hỏi..."
              className="w-full py-3 pl-12 pr-4 text-gray-800 rounded-full shadow-md focus:ring-4 focus:ring-sky-300 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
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
        <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b pb-3 flex items-center gap-2">
          <Info className="text-sky-500" size={26} /> Câu Hỏi Thường Gặp ({filteredFaqs.length})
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
              <span className="font-semibold text-sky-600">
                “{searchTerm}”
              </span>.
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
        className="text-center py-10 bg-gradient-to-br from-sky-50 to-sky-100 rounded-2xl border border-sky-200 shadow-lg"
      >
        <h2 className="text-2xl font-bold text-sky-800 mb-4">Cần hỗ trợ thêm?</h2>
        <p className="text-gray-600 mb-6 max-w-xl mx-auto">
          Nếu bạn không tìm thấy câu trả lời phù hợp, hãy liên hệ đội ngũ hỗ trợ của Trường Cao đẳng Công nghệ Thủ Đức.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/contact")}
            className="flex items-center justify-center bg-sky-600 hover:bg-sky-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md"
          >
            <MessageSquare size={20} className="mr-2" /> Gửi yêu cầu hỗ trợ
          </motion.button>
          <motion.a
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            href="tel:+842837203225"
            className="flex items-center justify-center border border-sky-600 text-sky-600 hover:bg-sky-50 font-semibold py-3 px-6 rounded-lg shadow-md"
          >
            <Phone size={20} className="mr-2" /> Gọi điện trực tiếp
          </motion.a>
        </div>
        <p className="text-sm text-gray-500 mt-6">
          © 2025 Trường Cao đẳng Công nghệ Thủ Đức – ETDC Support Center
        </p>
      </motion.section>
    </main>
  );
};

export default SupportView;
