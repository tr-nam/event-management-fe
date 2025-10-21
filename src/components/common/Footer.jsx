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
    <footer className="w-full bg-gray-100 text-gray-800 border-t border-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Logo + Links */}
        <div className="flex flex-col items-center sm:flex-row sm:justify-between sm:items-center gap-6">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center space-x-2 group transition duration-150"
          >
            <img
              src="/images/logo.png"
              alt="ETDC Logo"
              className="h-10 w-auto transition-transform duration-200 group-hover:scale-105"
              onError={(e) => {
                e.target.onerror = null
                e.target.src = 'https://placehold.co/100x100/eeeeee/333333?text=ETDC'
              }}
            />

          </Link>

          {/* Links */}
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

        {/* Divider + Copyright */}
        <div className="mt-8 border-t border-gray-300 pt-4 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} ETDC. Được phát triển bởi{' '}
          <span className="font-semibold text-blue-600 hover:text-blue-500 transition">
            ADNS
          </span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
