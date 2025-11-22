import React, { useState } from "react";
import { Shield, Users, Key, Monitor, UserCheck, Settings } from "lucide-react";
import toast from "react-hot-toast";
import RoleManager from "./RoleManager";

export default function PermissionManager() {
  const [activeTab, setActiveTab] = useState("roles");

  const tabs = [
    { id: "roles", label: "Vai trò", icon: <Shield size={20} /> },
    { id: "permissions", label: "Quyền", icon: <Key size={20} /> },
    { id: "screens", label: "Màn hình", icon: <Monitor size={20} /> },
    { id: "user-roles", label: "Gán vai trò", icon: <UserCheck size={20} /> },
    { id: "user-permissions", label: "Gán quyền", icon: <Settings size={20} /> },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Quản lý phân quyền</h1>
        <p className="text-sm text-gray-600 mt-1">
          Quản lý vai trò, quyền và màn hình trong hệ thống
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors
                  ${
                    activeTab === tab.id
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }
                `}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === "roles" && <RoleManager />}

          {activeTab === "permissions" && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Danh sách quyền</h2>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Thêm quyền
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <Key size={48} className="mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Chức năng đang được phát triển</p>
              </div>
            </div>
          )}

          {activeTab === "screens" && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Danh sách màn hình</h2>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Thêm màn hình
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <Monitor size={48} className="mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Chức năng đang được phát triển</p>
              </div>
            </div>
          )}

          {activeTab === "user-roles" && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Gán vai trò cho người dùng</h2>
              </div>
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <UserCheck size={48} className="mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Chức năng đang được phát triển</p>
              </div>
            </div>
          )}

          {activeTab === "user-permissions" && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Gán quyền cho người dùng</h2>
              </div>
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <Settings size={48} className="mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Chức năng đang được phát triển</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

