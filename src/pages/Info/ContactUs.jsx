import React, { useState, useEffect } from 'react';
import { Mail, Phone, Clock, MapPin, Zap } from 'lucide-react';

const ContactPage = () => {
    // State to manage form data and submission status
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [messageStatus, setMessageStatus] = useState(null); // 'success' or 'error'

    // Handles changes to form inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
     useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // Handles form submission
    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessageStatus(null);

        // Simulate API call
        setTimeout(() => {
            console.log('Contact form submitted:', formData);
            
            // Simulate successful submission
            setIsSubmitting(false);
            setMessageStatus('success');
            setFormData({ name: '', email: '', subject: '', message: '' });

            // Automatically clear the status message after 5 seconds
            setTimeout(() => setMessageStatus(null), 5000);
            
        }, 2000); 
    };

    // Reusable component for contact info cards
    const InfoCard = ({ icon, title, content }) => (
        <div className="flex items-start p-4 bg-white rounded-xl shadow-md border border-gray-200">
            <div className="flex-shrink-0 p-3 bg-sky-500 rounded-full text-white mr-4">
                {icon}
            </div>
            <div>
                <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                <p className="text-gray-600 break-words">{content}</p>
            </div>
        </div>
    );

    return (
        <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
            <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 space-y-10">
                
                {/* Header / Title */}
                <section className="text-center">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-3">
                        Liên Hệ Với Chúng Tôi
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Chúng tôi luôn sẵn lòng lắng nghe ý kiến, câu hỏi và đề xuất hợp tác của bạn.
                    </p>
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Contact Form */}
                    <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-xl shadow-xl">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-3">Gửi tin nhắn cho ETDC</h2>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Họ tên</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500 transition duration-150"
                                        placeholder="Ví dụ: Nguyễn Văn A"
                                        disabled={isSubmitting}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500 transition duration-150"
                                        placeholder="example@email.com"
                                        disabled={isSubmitting}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">Chủ đề</label>
                                <input
                                    type="text"
                                    id="subject"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500 transition duration-150"
                                    placeholder="Ví dụ: Hợp tác sự kiện"
                                    disabled={isSubmitting}
                                />
                            </div>

                            <div>
                                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">Nội dung</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    rows="5"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-sky-500 focus:border-sky-500 transition duration-150"
                                    placeholder="Chi tiết yêu cầu của bạn..."
                                    disabled={isSubmitting}
                                ></textarea>
                            </div>
                            
                            {/* Submission status messages */}
                            {messageStatus === 'success' && (
                                <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg flex items-center">
                                    <Zap size={20} className="mr-2" />
                                    Tin nhắn của bạn đã được gửi thành công! Chúng tôi sẽ phản hồi sớm nhất.
                                </div>
                            )}
                            {messageStatus === 'error' && (
                                <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg flex items-center">
                                    <Zap size={20} className="mr-2" />
                                    Đã xảy ra lỗi khi gửi tin nhắn. Vui lòng thử lại sau.
                                </div>
                            )}

                            <button
                                type="submit"
                                className={`w-full flex items-center justify-center py-3 px-4 text-white font-bold rounded-lg shadow-md transition duration-150 ${
                                    isSubmitting 
                                        ? 'bg-gray-400 cursor-not-allowed' 
                                        : 'bg-sky-600 hover:bg-sky-700 transform hover:scale-[1.01]'
                                }`}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                ) : (
                                    <Mail size={20} className="mr-2" />
                                )}
                                {isSubmitting ? 'Đang gửi...' : 'Gửi Tin Nhắn'}
                            </button>
                        </form>
                    </div>

                    {/* Contact Info */}
                    <div className="lg:col-span-1 space-y-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Thông tin liên lạc</h2>
                        <InfoCard 
                            icon={<MapPin size={20} />} 
                            title="Địa chỉ Trụ sở" 
                            content="Tòa nhà D, Khu phức hợp Công nghệ ABC, TP. Thủ Đức, TP.HCM, Việt Nam"
                        />
                        <InfoCard 
                            icon={<Phone size={20} />} 
                            title="Điện thoại" 
                            content="(+84) 901 234 567"
                        />
                        <InfoCard 
                            icon={<Mail size={20} />} 
                            title="Email Hỗ trợ" 
                            content="support@etdc.edu.vn"
                        />
                        <InfoCard 
                            icon={<Clock size={20} />} 
                            title="Giờ làm việc" 
                            content="Thứ Hai - Thứ Sáu: 8:00 - 17:00"
                        />
                        
                        {/* Map Placeholder */}
                        <div className="bg-gray-200 h-48 rounded-xl overflow-hidden shadow-md">
                            <img 
                                src="https://placehold.co/400x192/E5E7EB/4B5563?text=MAP+Placeholder" 
                                alt="Vị trí trên bản đồ"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ContactPage;