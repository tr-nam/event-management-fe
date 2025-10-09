import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Home from "./pages/Home";
import EventDetail from "./pages/EventDetail";
import DefaultLayouts from "./components/layouts/Users/DefaultLayouts.jsx";
import DashboardLayout from "./components/layouts/Dashboard/DashboardLayout.jsx";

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
        </Route>

        {/* Trang Users có Header + Footer */}
        <Route path="/" element={<DefaultLayouts />}>
          <Route index element={<Home />} /> {/* Trang chủ */}
          <Route path="/event/:id" element={<EventDetail />} /> {/* Trang chi tiet sự kiện */}
        </Route>

        {/* Trang lỗi 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
