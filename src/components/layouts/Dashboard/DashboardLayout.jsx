import React from 'react'
import { Outlet } from 'react-router-dom'
import Header from '@/components/common/Header'
import AppSidebar from '@/components/common/Sidebar'

const DashboardLayout = () => {
    return (
        <div className="flex flex-col h-screen overflow-hidden bg-gray-50 font-sans">
            {/* Header cố định trên cùng */}
            <Header />

            {/* Phần nội dung bên dưới */}
            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar bên trái */}
                <AppSidebar className="w-64 shrink-0 border-r" />

                {/* Nội dung chính cuộn riêng */}
                <main className="flex-1 overflow-y-auto p-4">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default DashboardLayout
