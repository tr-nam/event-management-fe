import React, { useState, useEffect } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea"; // <-- 1. IMPORT TEXTAREA
import { motion } from "framer-motion"; // Giữ lại cho button animation
import toast from "react-hot-toast";
import emailjs from "emailjs-com";
import AOS from "aos";
import "aos/dist/aos.css";

// 🔐 LƯU Ý BẢO MẬT: Nên giấu các key này vào file .env
const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || "service_c3wgnqs";
const TEMPLATE_ID =
  import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "template_admin_mp0rdco";
const PUBLIC_KEY =
  import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "BfomKw3INVJPKc4mx";

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState("");

  useEffect(() => {
    AOS.init({ duration: 1000, once: false, offset: 200 });
    AOS.refresh();
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    const loadingToast = toast.loading("Đang gửi tin nhắn... ⏳");

    try {
      await emailjs.send(SERVICE_ID, TEMPLATE_ID, formData, PUBLIC_KEY);

      setStatus("success");
      toast.dismiss(loadingToast);
      toast.success("✅ Gửi thành công!");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      console.error(error);
      setStatus("error");
      toast.dismiss(loadingToast);
      toast.error("❌ Gửi thất bại. Vui lòng thử lại sau!");
    }
  };

  // 2. CẬP NHẬT THÔNG TIN THẬT CỦA TRƯỜNG
  const contactInfo = [
    {
      icon: <Mail size={32} />,
      title: "Email",
      info: "contact@tdc.edu.vn",
    },
    {
      icon: <Phone size={32} />,
      title: "Điện thoại",
      info: "(028) 3896 6825",
    },
    {
      icon: <MapPin size={32} />,
      title: "Địa chỉ",
      info: "53 Võ Văn Ngân, P. Linh Chiểu, TP. Thủ Đức, TP. HCM",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 py-16 px-4">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Tiêu đề (Bỏ framer-motion, để AOS xử lý) */}
        <div data-aos="fade-down" className="text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Liên hệ với chúng tôi 💬
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Nếu bạn là sinh viên cần hỗ trợ, vui lòng gửi tin nhắn qua form bên
            dưới hoặc liên hệ trực tiếp.
          </p>
        </div>

        {/* Thông tin liên hệ (Bỏ framer-motion, để AOS xử lý) */}
        <div data-aos="fade-up" className="grid md:grid-cols-3 gap-6">
          {contactInfo.map((item, i) => (
            <div
              key={i}
              data-aos="zoom-in"
              data-aos-delay={i * 150}
              className="bg-white rounded-2xl shadow-lg p-6 text-center hover:shadow-2xl transition"
            >
              <div className="flex justify-center mb-3 text-blue-600">
                {item.icon}
              </div>
              <h3 className="font-semibold text-lg text-gray-800 mb-1">
                {item.title}
              </h3>
              <p className="text-gray-600">{item.info}</p>
            </div>
          ))}
        </div>

        {/* Form (Bỏ framer-motion, để AOS xử lý) */}
        <div
          data-aos="fade-left"
          className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8"
        >
          <h3 className="text-2xl font-bold text-gray-800 mb-6">
            Gửi tin nhắn cho chúng tôi
          </h3>
          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
            <Input
              name="name"
              placeholder="Họ và tên"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <Input
              type="email"
              name="email"
              placeholder="Email của bạn"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <Input
              name="subject"
              placeholder="Chủ đề tin nhắn"
              value={formData.subject}
              onChange={handleChange}
              required
              className="md:col-span-2"
            />
            {/* 3. SỬA LỖI: DÙNG TEXTAREA THAY VÌ INPUT */}
            <Textarea
              name="message"
              placeholder="Nội dung bạn muốn gửi..."
              value={formData.message}
              onChange={handleChange}
              required
              className="md:col-span-2 min-h-[120px]" // Dùng min-h thay vì h-32
            />

            <div className="md:col-span-2 flex justify-end">
              <Button
                variant="default"
                size="lg"
                type="submit"
                disabled={status === "sending"}
              >
                <motion.div
                  className="flex items-center gap-2"
                  animate={status === "sending" ? { rotate: 360 } : { rotate: 0 }}
                  transition={{
                    repeat: status === "sending" ? Infinity : 0,
                    duration: 1,
                    ease: "linear",
                  }}
                >
                  <Send size={18} />
                </motion.div>
                {status === "sending" ? "Đang gửi..." : "Gửi tin nhắn"}
              </Button>
            </div>
          </form>
        </div>

        {/* 4. SỬA LỖI: CẬP NHẬT LINK GOOGLE MAPS */}
        <div
          data-aos="fade-up"
          className="rounded-2xl overflow-hidden shadow-lg border border-gray-100"
        >
         <iframe
    title="Vị trí Trường Cao đẳng Công nghệ Thủ Đức"
   
    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.4749789205885!2d106.75548917485803!3d10.851432489301876!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752797e321f8e9%3A0xb3ff69197b10ec4f!2zVHLGsOG7nW5nIENhbyDEkeG6s25nIEPDtG5nIG5naOG7hyBUaOG7pyDEkOG7qWM!5e0!3m2!1svi!2s!4v1761918720346!5m2!1svi!2s" 
    width="100%"
    height="450" // Tăng chiều cao lên 450 cho đẹp hơn
    style={{ border: 0 }} // Đổi className="border-0" thành style
    allowFullScreen=""
    loading="lazy"
    referrerPolicy="no-referrer-when-downgrade"
    className="w-full" // className chỉ cần w-full
  ></iframe>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;


<iframe src=""></iframe>