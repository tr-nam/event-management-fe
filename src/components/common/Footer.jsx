// src/components/layout/Footer.jsx

import React from 'react'
import { NavLink, Link } from 'react-router-dom'
// 1. Đảm bảo import đúng 3 icon
import { Home, QrCode, User } from 'lucide-react'

// --- CÁC LINK CHO MÁY TÍNH (Footer to) ---
const footerLinks = [
  { label: 'Trang chủ', path: '/' },
  { label: 'Về chúng tôi', path: '/about' },
  { label: 'Liên hệ', path: '/contact' },
  { label: 'Hỗ trợ', path: '/support' },
]

// --- CÁC LINK CHO ĐIỆN THOẠI (3-icon) ---
const mobileNavLinks = [
  { label: 'Trang chủ', path: '/', icon: Home },
  { label: 'Mã điểm danh', path: '/profile/registered-events', icon: QrCode },
  { label: 'Trang cá nhân', path: '/profile/account', icon: User },
]

const Footer = () => {
  return (
    <>
      {/* ====== 1. GIAO DIỆN CHUNG (Footer to) ====== */}
      {/* * XÓA "hidden sm:block" ĐỂ NÓ HIỆN TRÊN CẢ ĐT VÀ MÁY TÍNH
        * THÊM "pb-20 sm:pb-0" để chừa khoảng trống cho thanh 3-icon ở dưới trên ĐT
      */}
      <footer className="w-full bg-gray-100 text-gray-800 border-t border-gray-300 mt-auto pb-20 sm:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Logo + Links */}
          <div className="flex flex-col items-center sm:flex-row sm:justify-between sm:items-center gap-6">
            <Link
              to="/"
              className="flex items-center space-x-2 group transition duration-150"
            >
              <img
                src="/images/logo.png"
                alt="ETDC Logo"
                className="h-10 w-auto"
                onError={(e) => {
                  e.target.onerror = null
                  e.target.src =
                    'https://placehold.co/100x100/eeeeee/333333?text=ETDC'
                }}
              />
            </Link>

            {/* Các link "Về chúng tôi", "Liên hệ" */}
            <nav className="flex flex-wrap justify-center gap-3 sm:gap-6 text-sm font-medium text-gray-700">
              {footerLinks.map((item, index) => (
                <Link
                  key={index}
                  to={item.path}
                  className="hover:text-blue-600 transition duration-150"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Copyright */}
          <div className="mt-8 border-t border-gray-300 pt-4 text-center text-xs text-gray-500">
            © {new Date().getFullYear()} ETDC. Được phát triển bởi{' '}
            <span className="font-semibold text-blue-600">
              ADNS
            </span>
          </div>
        </div>
      </footer>

      <div className="block sm:hidden fixed bottom-0 left-0 right-0 w-full h-16 bg-white border-t border-gray-200 shadow-[0_-2px_5px_rgba(0,0,0,0.05)] z-50">
        <div className="flex justify-around items-center h-full">
          {mobileNavLinks.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.label}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center text-xs font-medium transition-colors ${
                    isActive
                      ? 'text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`
                }
              >
                <Icon className="w-6 h-6 mb-0.5" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </div>
      </div>
    </>
  )
}

export default Footer