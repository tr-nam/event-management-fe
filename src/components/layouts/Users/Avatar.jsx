import React from "react";

const Avatar = ({ src, name }) => (
  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full mx-auto mb-4 bg-gray-300 relative overflow-hidden border-4 border-white shadow-lg">
    <img src={src || "https://via.placeholder.com/150"} alt={name || "Người dùng"} className="w-full h-full object-cover" />
    <div className="absolute bottom-0 right-0 bg-white p-1 rounded-full border border-gray-200 text-sm">📸</div>
  </div>
);

export default Avatar;
