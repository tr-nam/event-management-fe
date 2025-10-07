import React from 'react'
import { Link } from 'react-router-dom'

const footerLinks = [
    { label: 'Trang chủ', path: '/' },
    { label: 'Về chúng tôi', path: '/about' },
    { label: 'Liên hệ', path: '/contact' },
    { label: 'Hỗ trợ', path: '/support' },
]

const Footer = () => {
    return (
        <footer className="w-full bg-foreground/90 text-white border-t border-gray-700 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
                    {/* Logo */}
                    <Link
                        to="/"
                        className="flex items-center space-x-2 group transition duration-150"
                    >
                        <img
                            src="/images/logo1.png"
                            className="h-8 sm:h-10 w-auto transition-transform duration-200 group-hover:scale-105"
                            onError={(e) => {
                                e.target.onerror = null
                                e.target.src = 'https://placehold.co/100x100/202020/FFFFFF?text=ETDC'
                            }}
                        />
                        <span className="hidden sm:inline text-2xl font-extrabold text-blue-400 tracking-wider group-hover:text-blue-300">
                            ETDC
                        </span>
                    </Link>

                    {/* Liên kết điều hướng */}
                    <nav className="flex flex-wrap justify-center space-x-4 sm:space-x-6 text-sm font-medium">
                        {footerLinks.map((item, index) => (
                            <Link
                                key={index}
                                to={item.path}
                                className="hover:text-blue-400 transition duration-150 py-1 px-2 sm:px-4"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                {/* Copyright */}
                <div className="mt-6 border-t border-gray-700 pt-4 text-center text-xs text-gray-400">
                    © {new Date().getFullYear()} ETDC. Được phát triển bởi{' '}
                    <span className="font-semibold text-blue-400 hover:text-blue-300 transition">
                        ADNS
                    </span>
                </div>
            </div>
        </footer>
    )
}

export default Footer
