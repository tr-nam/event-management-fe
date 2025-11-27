import React from 'react'
import { Outlet } from 'react-router-dom'
import AppSidebar from '@/components/common/Sidebar'

const DashboardLayout = () => {
    return (
        <div className="flex h-screen overflow-hidden bg-gray-50 font-sans">
            {/* Sidebar bên trái */}
            <AppSidebar className="w-64 shrink-0 border-r" />

            {/* Nội dung chính */}
            <main className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-6 pt-20 md:pt-6">
                <Outlet />
            </main>
        </div>
    )
}

export default DashboardLayout
