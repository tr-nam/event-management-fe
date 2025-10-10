import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Home from "./pages/Home";
import DefaultLayouts from "./components/layouts/Users/DefaultLayouts.jsx";
import DashboardLayout from "./components/layouts/Dashboard/DashboardLayout.jsx";
import BannerManager from "./pages/BannerManager.jsx";
import AddBanner from "./pages/AddBanner.jsx";
import NotificationManager from "./pages/NotificationManager.jsx";
import DashboardVolunteers from "./pages/DashboardVolunteers";
import CheckIn from "./components/layouts/DashboardVolunteers/CheckIn";
import CheckOut from "./components/layouts/DashboardVolunteers/CheckOut";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Trang Users không có Header + Footer */}
        <Route path="/login" element={<Login />} />

        {/* Trang Dashboard (có Header + Sidebar) */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Home />} /> {/* Trang dashboard mặc định */}
          <Route path="loginabc" element={<Login />} /> {/* Trang quản lý admin */}
          <Route path="banner" element={<BannerManager />} /> {/* Trang quản lý banner*/}
          <Route path="addbanner" element={<AddBanner />} /> {/* Trang thêm banner*/}
          <Route path="notification" element={<NotificationManager />} /> {/* Trang quản lý thong báo*/}
          <Route path="loginabc" element={<Login />} />
          <Route path="volunteers" element={<DashboardVolunteers />} />
          <Route path="volunteers/checkin" element={<CheckIn />} />
          <Route path="volunteers/checkout" element={<CheckOut />} />
        </Route>

        {/* Trang Users có Header + Footer */}
        <Route path="/" element={<DefaultLayouts />}>
          <Route index element={<Home />} /> {/* Trang chủ */}
        </Route>



        {/* Trang lỗi 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
