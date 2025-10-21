import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
// import { Toaster } from "react-hot-toast"; // ⛔️ XÓA BỎ, vì đã dùng ToastContainer
import { useEffect } from "react";
import "react-toastify/dist/ReactToastify.css"; // ✅ Thêm import CSS cho toastify

import { AuthProvider } from "./pages/Auth/AuthContext.jsx";
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";

// --- Auth pages ---
import Login from "./pages/Auth/Login";
import ConfirmPassword from "./pages/Auth/ConfirmPassword";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ChangePassword from "./pages/Auth/ChangePassword";

// --- Info pages ---
import AboutView from "./pages/Info/About";
import ContactPage from "./pages/Info/ContactUs";
import SupportView from "./pages/Info/FAQ";
import UserNotifications from "./pages/Info/UserNotifications.jsx";
import Lich from "./pages/lich.jsx";
import Profile from "./pages/Info/Profile.jsx";
import EventsAttendedTab from "./pages/Info/tabs/EventsAttendedTab";
import RegisteredEventsTab from "./pages/Info/tabs/RegisteredEventsTab";
import RewardsTab from "./pages/Info/tabs/RewardsTab";
import AccountTab from "./pages/Info/tabs/AccountTab";

// --- Layouts ---
import DefaultLayouts from "./components/layouts/Users/DefaultLayouts.jsx";
import DashboardLayout from "./components/layouts/Dashboard/DashboardLayout.jsx";

// --- Dashboard pages
import EventManager from "./pages/DashboardEvent/EventManager.jsx";
import AddEvent from  "./pages/DashboardEvent/AddEvent.jsx";
import BannerManager from "./pages/DashboardBanner/BannerManager.jsx";
import AddBanner from "./pages/DashboardBanner/AddBanner.jsx";
import EditBanner from "./pages/DashboardBanner/EditBanner.jsx";
import NotificationManager from "./pages/DashboardNotification/NotificationManager.jsx";
import AddNotification from "./pages/DashboardNotification/AddNotification.jsx";
import EditNotification from "./pages/DashboardNotification/EditNotification.jsx";
import DashboardStatistics from "./pages/DashboardStatistics/statistics.jsx";

import DashboardVolunteers from "./pages/DashboardVolunteers";
import CheckIn from "./components/layouts/DashboardVolunteers/CheckIn";
import CheckOut from "./components/layouts/DashboardVolunteers/CheckOut";

// --- Others ---
import Home from "./pages/Home";
import EventDetail from "./pages/EventDetail";
import NotFound from "./pages/NotFound";

function App() {
  // 🔒 Chặn quay lại sau khi đăng xuất (Giữ nguyên logic của bạn)
  useEffect(() => {
    const handleBackButton = () => {
      if (!localStorage.getItem("authToken")) {
        window.location.href = "/login";
      }
    };
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handleBackButton);
    return () => window.removeEventListener("popstate", handleBackButton);
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ----------- AUTH ROUTES (Không có layout) ----------- */}
          <Route path="/login" element={<Login />} />
          <Route path="/confirm-password" element={<ConfirmPassword />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/change-password" element={<ChangePassword />} />

        {/* Trang Dashboard (có Header + Sidebar) */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Home />} /> {/* Trang dashboard mặc định */}
          <Route path="loginabc" element={<Login />} /> {/* Trang quản lý admin */}
          <Route path="banners" element={<BannerManager />} /> {/* Trang quản lý banner*/}
          <Route path="banners/addbanner" element={<AddBanner />} /> {/* Trang thêm banner*/}
          <Route path="banners/editbanner/:id" element={<EditBanner />} /> {/* Trang chỉnh sửa banner*/}
          <Route path="events" element={<EventManager/>} /> {/* Trang quản lý sự kiện*/}
          <Route path="events/addevent" element={<AddEvent/>} /> {/* Trang thêm event*/}
          <Route path="notification" element={<NotificationManager />} /> {/* Trang quản lý thong báo*/}
          <Route path="volunteers" element={<DashboardVolunteers />} />
          <Route path="volunteers/checkin" element={<CheckIn />} />
          <Route path="volunteers/checkout" element={<CheckOut />} />
        </Route>
          {/* Trang Dashboard (có Header + Sidebar) */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Home />} /> {/* Trang dashboard mặc định */}
            <Route path="loginabc" element={<Login />} />{" "}
            {/* Trang quản lý admin */}
            <Route path="banners" element={<BannerManager />} />{" "}
            {/* Trang quản lý banner*/}
            <Route path="banners/addbanner" element={<AddBanner />} />{" "}
            {/* Trang thêm banner*/}
            <Route path="notification" element={<NotificationManager />} />{" "}
            {/* Trang quản lý thong báo*/}
            <Route
              path="notification/addnotification"
              element={<AddNotification />}
            />{" "}
            {/* Trang thêm thông báo*/}
            <Route
              path="/dashboard/notification/edit/:id"
              element={<EditNotification />}
            />
            <Route path="volunteers" element={<DashboardVolunteers />} />
            <Route path="volunteers/checkin" element={<CheckIn />} />
            <Route path="volunteers/checkout" element={<CheckOut />} />
          </Route>
          {/* ----------- DASHBOARD (PROTECTED) ----------- */}
          {/* ----------- DASHBOARD (Layout riêng & Bảo vệ) ----------- */}
          {/* ✅ GỘP 3 KHỐI DASHBOARD LẠI LÀM 1 */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            {/* Trang mặc định của dashboard */}
            <Route index element={<Navigate to="statistics" replace />} />
            <Route path="statistics" element={<DashboardStatistics />} /> {/* Sửa path */}

            {/* Quản lý Banner */}
            <Route path="banners" element={<BannerManager />} />
            <Route path="banners/addbanner" element={<AddBanner />} />
            <Route path="banners/editbanner/:id" element={<EditBanner />} />

            {/* Quản lý Thông báo */}
            <Route path="notification" element={<NotificationManager />} />
            <Route path="notification/addnotification" element={<AddNotification />} />
            <Route path="notification/edit/:id" element={<EditNotification />} /> {/* Sửa path */}

            {/* Quản lý Volunteers */}
            <Route path="volunteers" element={<DashboardVolunteers />} />
            <Route path="volunteers/checkin" element={<CheckIn />} />
            <Route path="volunteers/checkout" element={<CheckOut />} />
            
            {/* Route loginabc cũ của bạn (nếu vẫn cần) */}
            <Route path="loginabc" element={<Login />} />
          </Route>

          {/* ----------- PUBLIC & PROFILE (Layout chung Header/Footer) ----------- */}
          <Route path="/" element={<DefaultLayouts />}>
            {/* --- Các trang public --- */}
            <Route index element={<Home />} />
            <Route path="about" element={<AboutView />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="support" element={<SupportView />} />
            <Route path="event/:id" element={<EventDetail />} />

            {/* --- Trang thông báo (cũng dùng layout chung) --- */}
            <Route path="notifications" element={<UserNotifications />} /> {/* ✅ DI CHUYỂN VÀO */}
            
            {/* --- Trang Profile (cũng dùng layout chung & Bảo vệ) --- */}
            {/* ✅ DI CHUYỂN VÀO */}
            <Route
              path="profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            >
              {/* 👉 Redirect mặc định sang tab đầu tiên */}
              <Route index element={<Navigate to="events-attended" replace />} />
              <Route path="events-attended" element={<EventsAttendedTab />} />
              <Route path="registered-events" element={<RegisteredEventsTab />} />
              <Route path="rewards" element={<RewardsTab />} />
              <Route path="account" element={<AccountTab />} />
            </Route>
            
          </Route>
          </Route>

          {/* ----------- PROFILE (PROTECTED) ----------- */}
          <Route path="/profile" element={ <ProtectedRoute><Profile /></ProtectedRoute>}>
            {/* 👉 Redirect mặc định sang tab đầu tiên */}
            <Route index element={<Navigate to="events-attended" replace />} />
            <Route path="events-attended" element={<EventsAttendedTab />} />
            <Route path="registered-events" element={<RegisteredEventsTab />} />
            <Route path="rewards" element={<RewardsTab />} />
            <Route path="account" element={<AccountTab />} />
          </Route>


                    <Route path="/notifications" element={<UserNotifications />} />
                    <Route path="/lich" element={<Lich />} />



          {/* ----------- 404 PAGE ----------- */}
          <Route path="*" element={<NotFound />} />
        </Routes>

        {/* ----------- TOAST ----------- */}
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
        {/* <Toaster position="top-center" reverseOrder={false} /> ⛔️ XÓA BỎ */}
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;