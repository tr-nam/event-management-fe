import Footer from '@/components/common/Footer.jsx'
import Header from '@/components/common/Header.jsx'
import React from 'react'
import { Outlet } from 'react-router-dom'
// **THAY ĐỔI Ở ĐÂY**
import { useAuth } from '../../../pages/Auth/AuthContext.jsx'; 
// **HẾT THAY ĐỔI**

const DefaultLayouts = () => {
    // Lấy trạng thái đăng nhập từ Context
    const { isLoggedIn } = useAuth();
    
    return (
        <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
            {/* Truyền trạng thái đăng nhập vào Header */}
            <Header isLoggedIn={isLoggedIn} /> 
            
            <main className="flex-grow">
                <Outlet />
            </main>
            
            <Footer />
        </div>
    )
}

export default DefaultLayouts