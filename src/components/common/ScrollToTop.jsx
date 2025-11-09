import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll lên đầu trang khi route thay đổi
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant", // Hoặc "smooth" nếu muốn scroll mượt
    });
  }, [pathname]);

  // Scroll lên đầu khi component mount lần đầu (khi reload trang)
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, []);

  return null;
}

