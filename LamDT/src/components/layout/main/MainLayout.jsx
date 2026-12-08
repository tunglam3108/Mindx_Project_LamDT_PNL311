import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "../Header";
import { Footer } from "../Footer";

export function MainLayout({ user, onLogout, cartCount }) {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header user={user} onLogout={onLogout} cartCount={cartCount} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />

      {/* Nút Back to Top (đặt phía trên nút Tư vấn Dược sĩ ở góc phải) */}
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          title="Lên đầu trang"
          aria-label="Lên đầu trang"
          className="fixed bottom-20 right-6 z-40 w-11 h-11 rounded-full bg-white hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 shadow-lg flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 15l7-7 7 7"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
