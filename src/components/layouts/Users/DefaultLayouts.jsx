import Footer from '@/components/common/Footer.jsx'
import Header from '@/components/common/Header.jsx'
import React from 'react'
import { Outlet } from 'react-router-dom'

const DefaultLayouts = () => {
    return (
        <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
            <Header />
            <main className="flex-grow">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}

export default DefaultLayouts