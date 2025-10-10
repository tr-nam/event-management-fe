import React, { useState,useEffect } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import emailjs from "emailjs-com";



const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });


  const [status, setStatus] = useState("");

    useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // 🌀 Xử lý nhập dữ liệu
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 📨 Gửi mail đến admin + phản hồi lại sinh viên
 const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    toast.loading("Đang gửi tin nhắn... ⏳");

    const serviceID = "service_c3wgnqs";
    const adminTemplate = "template_admin_mp0rdco"; // Gửi cho admin
    const studentTemplate = "template_student_v9djhwx"; // Gửi phản hồi cho sinh viên
    const publicKey = "BfomKw3INVJPKc4mx";

    try {
      await emailjs.send(serviceID, adminTemplate, formData, publicKey);
      await emailjs.send(serviceID, studentTemplate, {
        to_name: formData.name,
        to_email: formData.email,
      }, publicKey);

      setStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "" });
      toast.dismiss();
      toast.success("✅ Gửi thành công! Chúng tôi sẽ phản hồi sớm nhất.");
    } catch (error) {
      console.error("❌ Lỗi khi gửi:", error);
      setStatus("error");
      toast.dismiss();
      toast.error("❌ Gửi thất bại. Vui lòng thử lại sau!");
    }
  };
 return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 py-16 px-4">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* 🌟 Tiêu đề trang */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Liên hệ với chúng tôi 💬
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Nếu bạn là sinh viên cần hỗ trợ, vui lòng gửi tin nhắn qua form bên
            dưới hoặc liên hệ trực tiếp qua các kênh thông tin.
          </p>
        </motion.div>

        {/* Thông tin liên hệ */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid md:grid-cols-3 gap-6"
        >
          {[
            { icon: <Mail size={32} />, title: "Email", info: "contact@truongabc.edu.vn" },
            { icon: <Phone size={32} />, title: "Điện thoại", info: "02838966825" },
            { icon: <MapPin size={32} />, title: "Địa chỉ", info: "53 Đ. Võ Văn Ngân, Phường, Thủ Đức, Hồ Chí Minh, Vietnam" },
          ].map((item, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg p-6 text-center hover:shadow-2xl transition">
              <div className="flex justify-center mb-3 text-blue-600">{item.icon}</div>
              <h3 className="font-semibold text-lg text-gray-800 mb-1">{item.title}</h3>
              <p className="text-gray-600">{item.info}</p>
            </div>
          ))}
        </motion.div>

        {/* 📨 Form liên hệ */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8"
        >
          <h3 className="text-2xl font-bold text-gray-800 mb-6">
            Gửi tin nhắn cho chúng tôi
          </h3>

          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Họ và tên</label>
              <input
                type="text"
                name="name"
                placeholder="Nguyễn Văn A"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full p-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 outline-none"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Email</label>
              <input
                type="email"
                name="email"
                placeholder="example@gmail.com"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full p-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-gray-700 font-medium mb-2">Chủ đề</label>
              <input
                type="text"
                name="subject"
                placeholder="Ví dụ: Hỏi về học phí"
                value={formData.subject}
                onChange={handleChange}
                required
                className="w-full p-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-gray-700 font-medium mb-2">Nội dung tin nhắn</label>
              <textarea
                name="message"
                rows="5"
                placeholder="Nội dung bạn muốn gửi..."
                value={formData.message}
                onChange={handleChange}
                required
                className="w-full p-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring focus:ring-blue-100 outline-none resize-none"
              />
            </div>

            <div className="md:col-span-2 flex justify-end">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={status === "sending"}
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-all disabled:opacity-70"
              >
                <Send size={18} />
                {status === "sending" ? "Đang gửi..." : "Gửi tin nhắn"}
              </motion.button>
            </div>
          </form>
        </motion.div>

        {/* 📍 Google Map */}
<motion.div
  initial={{ opacity: 0, y: 30 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.3 }}
  className="rounded-2xl overflow-hidden shadow-lg border border-gray-100"
>
  <iframe
    title="Vị trí Trường Cao đẳng Công nghệ Thủ Đức"
    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.4749789205885!2d106.75548917485803!3d10.851432489301876!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752797e321f8e9%3A0xb3ff69197b10ec4f!2sThu%20Duc%20College%20of%20Technology!5e0!3m2!1svi!2s!4v1760064995660!5m2!1svi!2s"
    width="100%"
    height="400"
    allowFullScreen=""
    loading="lazy"
    className="border-0"
  ></iframe>
</motion.div>

      </div>
    </div>
  );
};

export default ContactPage;
