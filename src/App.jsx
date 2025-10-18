import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer, toast } from 'react-toastify';
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./pages/Auth/AuthContext.jsx";
import Login from "./pages/Auth/Login";
import ConfirmPassword from "./pages/Auth/ConfirmPassword";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ChangePassword from "./pages/Auth/ChangePassword";

import AboutView from "./pages/Info/About";
import ContactPage from "./pages/Info/ContactUs";
import SupportView from "./pages/Info/FAQ";
import Profile from "./pages/Info/Profile.jsx";
import EventsAttendedTab from "./pages/Info/tabs/EventsAttendedTab";
import RegisteredEventsTab from "./pages/Info/tabs/RegisteredEventsTab";
import RewardsTab from "./pages/Info/tabs/RewardsTab";
import AccountTab from "./pages/Info/tabs/AccountTab";


import NotFound from "./pages/NotFound";
import Home from "./pages/Home";
import DefaultLayouts from "./components/layouts/Users/DefaultLayouts.jsx";
import DashboardLayout from "./components/layouts/Dashboard/DashboardLayout.jsx";
import BannerManager from "./pages/DashboardBanner/BannerManager.jsx";
import AddBanner from "./pages/DashboardBanner/AddBanner.jsx";
import NotificationManager from "./pages/NotificationManager.jsx";
import DashboardVolunteers from "./pages/DashboardVolunteers";
import CheckIn from "./components/layouts/DashboardVolunteers/CheckIn";
import CheckOut from "./components/layouts/DashboardVolunteers/CheckOut";
import EventDetail from "./pages/EventDetail";


function App() {
  return (
     <AuthProvider>
    <BrowserRouter>
      <Routes>
        {/* Trang Users không có Header + Footer */}
         <Route path="/login" element={<Login />} />
        <Route path="/confirm-password" element={<ConfirmPassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/change-password" element={<ChangePassword />} />

        {/* Trang Dashboard (có Header + Sidebar) */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Home />} /> {/* Trang dashboard mặc định */}
          <Route path="loginabc" element={<Login />} /> {/* Trang quản lý admin */}
          <Route path="banner" element={<BannerManager />} /> {/* Trang quản lý banner*/}
          <Route path="addbanner" element={<AddBanner />} /> {/* Trang thêm banner*/}
          <Route path="notification" element={<NotificationManager />} /> {/* Trang quản lý thong báo*/}
          <Route path="volunteers" element={<DashboardVolunteers />} />
          <Route path="volunteers/checkin" element={<CheckIn />} />
          <Route path="volunteers/checkout" element={<CheckOut />} />
        </Route>

        {/* Trang Users có Header + Footer */}
        <Route path="/" element={<DefaultLayouts />}>
          <Route index element={<Home />} /> {/* Trang chủ */}
          <Route path="about" element={<AboutView />} /> {/* Trang about */}
          <Route path="contact" element={<ContactPage />} /> {/* Trang contact */}
          <Route path="support" element={<SupportView />} /> {/* Trang support */}
          <Route path="/event/:id" element={<EventDetail />} /> {/* Trang chi tiet sự kiện */}
        </Route>
{/* trang profile */}
        <Route path="/profile" element={<Profile />}>
          <Route path="events-attended" element={<EventsAttendedTab />} />
          <Route path="registered-events" element={<RegisteredEventsTab />} />
          <Route path="rewards" element={<RewardsTab />} />
          <Route path="account" element={<AccountTab />} />
          </Route>


        {/* Trang lỗi 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="light" />
       <Toaster position="top-center" reverseOrder={false} />
    </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
