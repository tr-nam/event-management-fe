import React, { useState, useEffect, useMemo } from 'react'; // ← THÊM useMemo
import { Search, HelpCircle, ChevronDown, MessageSquare, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; // ← THÊM useNavigate

// --- Component FAQ Item ---
const FAQItem = ({ question, answer }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border-b border-gray-200">
            <button 
                className="flex justify-between items-center w-full py-4 text-left focus:outline-none"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className="text-lg font-semibold text-gray-800 flex items-center">
                    <HelpCircle size={20} className="text-sky-500 mr-3 flex-shrink-0" />
                    {question}
                </span>
                <ChevronDown size={20} className={`text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-96 opacity-100 py-3' : 'max-h-0 opacity-0'}`}>
                <p className="text-gray-600 pl-8 pb-4 pr-2 leading-relaxed">{answer}</p>
            </div>
        </div>
    );
};

// --- Support View ---
const SupportView = () => { // ← XÓA onNavigate prop
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate(); // ← THÊM useNavigate

    const faqData = useMemo(() => [
        { q: "Làm thế nào để tôi đăng ký tham gia một sự kiện?", a: "Bạn chỉ cần truy cập trang chi tiết sự kiện, nhấn 'Đăng ký ngay', và đảm bảo đã đăng nhập." },
        { q: "Tôi có thể hủy đăng ký sự kiện được không?", a: "Có, bạn có thể hủy đăng ký bất cứ lúc nào trước thời gian bắt đầu sự kiện." },
        { q: "Tôi nên làm gì nếu không nhận được email xác nhận đăng ký?", a: "Kiểm tra thư mục Spam/Junk. Nếu vẫn không thấy, liên hệ đội hỗ trợ với thông tin đăng ký." },
        { q: "ETDC có cung cấp chứng chỉ tham gia sự kiện không?", a: "Tùy thuộc sự kiện, các hội thảo lớn hoặc khóa đào tạo thường cấp chứng chỉ." },
        { q: "Làm thế nào để đề xuất tổ chức một sự kiện mới trên ETDC?", a: "Liên hệ bộ phận Quản lý Cộng đồng qua biểu mẫu trên trang Liên hệ để được hướng dẫn." },
    ], []);

    const filteredFaqs = useMemo(() => {
        if (!searchTerm) return faqData;
        const lower = searchTerm.toLowerCase();
        return faqData.filter(f => f.q.toLowerCase().includes(lower) || f.a.toLowerCase().includes(lower));
    }, [searchTerm, faqData]);

    
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-12">
            
            {/* Hero Section */}
            <section className="text-center py-10 bg-sky-600 rounded-2xl shadow-xl text-white">
                <h1 className="text-4xl sm:text-5xl font-extrabold mb-3">Trung Tâm Hỗ Trợ</h1>
                <p className="text-lg max-w-3xl mx-auto mb-6 opacity-90">
                    Tìm kiếm câu trả lời cho các thắc mắc phổ biến hoặc gửi yêu cầu hỗ trợ trực tiếp.
                </p>
                <div className="max-w-lg mx-auto px-4 relative">
                    <input
                        type="search"
                        placeholder="Tìm kiếm câu hỏi..."
                        className="w-full py-3 pl-12 pr-4 text-gray-800 rounded-full shadow-lg focus:ring-sky-200 focus:border-sky-200 transition duration-150"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <Search size={20} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" />
                </div>
            </section>

            {/* FAQ Section */}
            <section className="bg-white p-6 sm:p-10 rounded-xl shadow-2xl">
                <h2 className="text-3xl font-bold text-gray-900 mb-8 border-b pb-3">
                    Câu Hỏi Thường Gặp ({filteredFaqs.length})
                </h2>
                <div className="space-y-4">
                    {filteredFaqs.length > 0 ? (
                        filteredFaqs.map((item, idx) => (
                            <FAQItem key={idx} question={item.q} answer={item.a} />
                        ))
                    ) : (
                        <p className="text-center text-xl text-gray-500 py-10">
                            Không tìm thấy câu hỏi phù hợp với "<span className="font-semibold text-red-500">{searchTerm}</span>".
                        </p>
                    )}
                </div>
            </section>

            {/* Contact CTA */}
            <section className="text-center py-8 bg-gray-100 rounded-xl border border-gray-200 shadow-md">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Bạn cần hỗ trợ thêm?</h2>
                <p className="text-gray-600 mb-6 max-w-xl mx-auto">
                    Nếu bạn không tìm thấy câu trả lời ở trên, vui lòng liên hệ đội ngũ hỗ trợ của chúng tôi.
                </p>
                <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                    <button 
                        onClick={() => navigate('/contact')} // ← SỬA THÀNH navigate
                        className="flex items-center justify-center bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-6 rounded-lg shadow-md transition duration-150 transform hover:scale-[1.03]"
                    >
                        <MessageSquare size={20} className="mr-2" /> Gửi Yêu Cầu Hỗ Trợ
                    </button>
                    <a 
                        href="tel:+84123456789" 
                        className="flex items-center justify-center border border-sky-600 text-sky-600 hover:bg-sky-50 font-bold py-3 px-6 rounded-lg shadow-md transition duration-150 transform hover:scale-[1.03]"
                    >
                        <Phone size={20} className="mr-2" /> Gọi điện trực tiếp
                    </a>
                </div>
            </section>

        </main>
    );
};

export default SupportView;