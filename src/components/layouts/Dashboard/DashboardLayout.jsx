import React from 'react'
import { Outlet } from 'react-router-dom'
import Header from '@/components/common/Header' // đường dẫn tuỳ dự án của bạn
import AppSidebar from '@/components/common/Sidebar' // Sidebar tự tạo

const DashboardLayout = () => {
    return (
        <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
            {/* Header cố định trên cùng */}
            <Header />

            {/* Phần dưới Header chia làm 2 cột: Sidebar + Main */}
            <div className="flex flex-1">
                {/* Sidebar bên trái */}
                <AppSidebar />

                {/* Nội dung chính */}
                <main className="flex-1 p-4 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default DashboardLayout
