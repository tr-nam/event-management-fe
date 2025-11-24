// App.js
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { Toaster } from "react-hot-toast";
import { useEffect } from "react";
import "react-toastify/dist/ReactToastify.css";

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
import NotificationDetail from "./pages/Info/NotificationDetail.jsx";
import Lich from "./pages/lich.jsx";
import Profile from "./pages/Info/Profile.jsx";
import EventsAttendedTab from "./pages/Info/tabs/EventsAttendedTab";
import RegisteredEventsTab from "./pages/Info/tabs/RegisteredEventsTab";
import RewardsTab from "./pages/Info/tabs/RewardsTab";
import AccountTab from "./pages/Info/tabs/AccountTab";
import Search from "./pages/Info/Search.jsx";

// --- Layouts ---
import DefaultLayouts from "./components/layouts/Users/DefaultLayouts.jsx";
import DashboardLayout from "./components/layouts/Dashboard/DashboardLayout.jsx";

// --- Dashboard pages ---
import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import EventManager from "./pages/DashboardEvent/EventManager.jsx";
import AddEvent from "./pages/DashboardEvent/AddEvent.jsx";
import EventView from "./pages/DashboardEvent/EventView.jsx";
import AddEventSession from "./pages/DashboardEvent/AddEventSession.jsx";
import SessionVolunteers from "./pages/DashboardEvent/SessionVolunteers.jsx";
import EditEvent from "./pages/DashboardEvent/EditEvent.jsx";
import BannerManager from "./pages/DashboardBanner/BannerManager.jsx";
import AddBanner from "./pages/DashboardBanner/AddBanner.jsx";
import EditBanner from "./pages/DashboardBanner/EditBanner.jsx";
import NotificationManager from "./pages/DashboardNotification/NotificationManager.jsx";
import AddNotification from "./pages/DashboardNotification/AddNotification.jsx";
import EditNotification from "./pages/DashboardNotification/EditNotification.jsx";
import SemesterManager from "./pages/DashboardSemester/SemesterManager.jsx";
import AddSemester from "./pages/DashboardSemester/AddSemester.jsx";
import EditSemester from "./pages/DashboardSemester/EditSemester.jsx";
import ClassManager from "./pages/DashboardClass/ClassManager.jsx";
import AddClass from "./pages/DashboardClass/AddClass.jsx";
import EditClass from "./pages/DashboardClass/EditClass.jsx";
import FacultyManager from "./pages/DashboardFaculty/FacultyManager.jsx";
import AddFaculty from "./pages/DashboardFaculty/AddFaculty.jsx";
import EditFaculty from "./pages/DashboardFaculty/EditFaculty.jsx";
import MajorManager from "./pages/DashboardMajor/MajorManager.jsx";
import AddMajor from "./pages/DashboardMajor/AddMajor.jsx";
import EditMajor from "./pages/DashboardMajor/EditMajor.jsx";
import EventStatistics from "./pages/DashboardStatistics/EventStatistics.jsx";
import DashboardVolunteers from "./pages/DashboardVolunteers";
import CheckIn from "./components/layouts/DashboardVolunteers/CheckIn";
import CheckOut from "./components/layouts/DashboardVolunteers/CheckOut";
import UserManager from "./pages/DashboardUser/UserManager.jsx";
import AddUser from "./pages/DashboardUser/AddUser.jsx";
import EditUser from "./pages/DashboardUser/EditUser.jsx";
import PermissionManager from "./pages/DashboardPermission/PermissionManager.jsx";
import AddRole from "./pages/DashboardPermission/AddRole.jsx";
import EditRole from "./pages/DashboardPermission/EditRole.jsx";
import AddPermission from "./pages/DashboardPermission/AddPermission.jsx";
import EditPermission from "./pages/DashboardPermission/EditPermission.jsx";
import EventAttendancePage from "./pages/DashboardEvent/EventAttendancePage.jsx";
// --- Others ---
import Home from "./pages/Home";
import EventDetail from "./pages/EventDetail";
import EventRegistration from "./pages/EventRegistration";
import NotFound from "./pages/NotFound";
import DynamicTitle from "./components/common/DynamicTitle.jsx";
import ScrollToTop from "./components/common/ScrollToTop.jsx";
import EditEventSession from "@/pages/DashboardEvent/EditEventSesstion.jsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();
function App() {
  // 🔒 Chặn quay lại sau khi đăng xuất (Giữ nguyên)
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
        <QueryClientProvider client={queryClient}>
          <ScrollToTop />
          <DynamicTitle />
          <Routes>
            {/* ----------- AUTH ROUTES (Không có layout) ----------- */}
            <Route path="/login" element={<Login />} />
            <Route path="/confirm-password" element={<ConfirmPassword />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Trang Đổi mật khẩu (Bắt buộc bọc) */}
            <Route
              path="/change-password"
              element={
                <ProtectedRoute>
                  <ChangePassword />
                </ProtectedRoute>
              }
            />

            {/* ----------- DASHBOARD (Bắt buộc bọc) ----------- */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              {/* Trang mặc định của dashboard */}
              <Route index element={<Dashboard />} />

              {/* (Các route con của dashboard...) */}
              <Route path="events" element={<EventManager />} />
              <Route path="events/addevent" element={<AddEvent />} />
              <Route path="events/edit/:id" element={<EditEvent />} />
              <Route path="events/view/:id" element={<EventView />} />
              <Route path="statistics/:eventId" element={<EventStatistics />} />

              <Route path="events/:eventId/attendance" element={<EventAttendancePage />} />

              <Route
                path="events/:id/addeventsession"
                element={<AddEventSession />}
              />
              <Route
                path="events/:id/editeventsession/:sessId"
                element={<EditEventSession />}
              />
              <Route
                path="events/:id/addeventsession"
                element={<AddEventSession />}
              />
              <Route
                path="events/:eventId/shifts"
                element={<SessionVolunteers />}
              />
              <Route
                path="events/:eventId/stats"
                element={<EventStatistics />}
              />
              <Route path="banners" element={<BannerManager />} />
              <Route path="banners/addbanner" element={<AddBanner />} />
              <Route path="banners/editbanner/:id" element={<EditBanner />} />
              <Route path="notification" element={<NotificationManager />} />
              <Route
                path="notification/addnotification"
                element={<AddNotification />}
              />
              <Route
                path="notification/edit/:id"
                element={<EditNotification />}
              />
              <Route path="volunteers" element={<DashboardVolunteers />} />
              <Route path="volunteers/checkin" element={<CheckIn />} />
              <Route path="volunteers/checkout" element={<CheckOut />} />
              <Route path="semesters" element={<SemesterManager />} />
              <Route path="semesters/addsemester" element={<AddSemester />} />
              <Route
                path="semesters/editsemester/:id"
                element={<EditSemester />}
              />
              <Route path="users" element={<UserManager />} />
              <Route path="users/add" element={<AddUser />} />
              <Route path="users/edit/:id" element={<EditUser />} />
              <Route path="permissions" element={<PermissionManager />} />
              <Route path="permissions/roles/add" element={<AddRole />} />
              <Route path="permissions/roles/edit/:id" element={<EditRole />} />
              <Route path="permissions/permissions/add" element={<AddPermission />} />
              <Route path="permissions/permissions/edit/:id" element={<EditPermission />} />
              <Route path="class" element={<ClassManager />} />
              <Route path="class/add" element={<AddClass />} />
              <Route path="class/edit/:id" element={<EditClass />} />
              <Route path="faculty" element={<FacultyManager />} />
              <Route path="faculty/add" element={<AddFaculty />} />
              <Route path="faculty/edit/:id" element={<EditFaculty />} />
              <Route path="major" element={<MajorManager />} />
              <Route path="major/add" element={<AddMajor />} />
              <Route path="major/edit/:id" element={<EditMajor />} />
            </Route>

            {/* ----------- PUBLIC & PROFILE (Layout có Header/Footer) ----------- */}
            <Route path="/" element={<DefaultLayouts />}>
              {/* Trang chủ (Public - Ai cũng xem được) */}
              <Route index element={<Home />} />

              {/* Các trang public khác */}
              <Route path="about" element={<AboutView />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="support" element={<SupportView />} />
              <Route path="event/:id" element={<EventDetail />} />
              <Route path="event/:id/register" element={<EventRegistration />} />
              <Route path="/notifications" element={<UserNotifications />} />
              <Route path="/notifications/:id" element={<NotificationDetail />} />

              <Route path="lich" element={<Lich />} />
              <Route path="search" element={<Search />} />

              {/* Profile (Bắt buộc bọc) */}
              <Route
                path="profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              >
                <Route
                  index
                  element={<Navigate to="events-attended" replace />}
                />
                <Route path="events-attended" element={<EventsAttendedTab />} />
                <Route
                  path="registered-events"
                  element={<RegisteredEventsTab />}
                />
                <Route path="rewards" element={<RewardsTab />} />
                <Route path="account" element={<AccountTab />} />
              </Route>
            </Route>

            {/* ----------- 404 PAGE ----------- */}
            <Route path="*" element={<NotFound />} />
          </Routes>

          {/* ----------- TOAST (Giữ nguyên) ----------- */}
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
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { fontSize: "14px" },
            }}
          />
        </QueryClientProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
