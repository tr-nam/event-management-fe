import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Home from "./pages/Home";
import DefaultLayouts from "./components/layouts/Users/DefaultLayouts.jsx";
import DashboardLayout from "./components/layouts/Dashboard/DashboardLayout.jsx";
import DashboardVolunteers from "./pages/DashboardVolunteers";
import CheckIn from "./components/layouts/DashboardVolunteers/CheckIn";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Trang Users không có Header + Footer */}
        <Route path="/login" element={<Login />} />

        {/* Trang Dashboard (có Header + Sidebar) */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Home />} /> {/* Trang dashboard mặc định */}
          <Route path="loginabc" element={<Login />} />
          <Route path="volunteers" element={<DashboardVolunteers />} />
          <Route path="volunteers/checkin" element={<CheckIn />} />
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
