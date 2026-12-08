//* Header nằm trong MainLayout nên xuất hiện ở MỌI trang

import { ROUTES } from "@/constants";
import { ROLES } from "@/features/auth";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

export function Header({ user, cartCount = 0 }) {
  const [loadedAt] = useState(new Date().toLocaleTimeString("vi-VN"));
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Lấy từ khóa từ URL (nếu có) để giữ đồng bộ ô input
  const [keyword, setKeyword] = useState(searchParams.get("q") || "");

  useEffect(() => {
    setKeyword(searchParams.get("q") || "");
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    if (trimmed) {
      navigate(`${ROUTES.PRODUCTS}?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(ROUTES.PRODUCTS);
    }
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50 border-b-4 border-emerald-500">
      {/* Top bar hiển thị giờ tải trang */}
      <div className="bg-emerald-50 text-emerald-700 text-xs py-1 px-4 flex justify-end">
        <p>
          Ứng dụng được tải vào lúc:{" "}
          <span className="font-semibold">{loadedAt}</span>
        </p>
      </div>

      {/* Vùng điều hướng chính */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-4">
          {/* 1. Logo website bán thuốc */}
          <div className="flex-shrink-0 flex items-center">
            <Link to={ROUTES.HOME} className="flex items-center gap-2">
              <span className="text-2xl">💊</span>
              <span className="font-bold text-2xl text-emerald-600 tracking-tight">
                MediCare
              </span>
            </Link>
          </div>

          {/* 2. Menu Links ở giữa */}
          <div className="hidden lg:flex space-x-6 items-center">
            <Link
              to={ROUTES.HOME}
              className="text-gray-600 hover:text-emerald-600 font-medium transition-colors"
            >
              Trang chủ
            </Link>
            <Link
              to={ROUTES.PRODUCTS}
              className="text-gray-600 hover:text-emerald-600 font-medium transition-colors"
            >
              Tủ thuốc
            </Link>

            {/* Chỉ hiện Thông tin người dùng khi đã đăng nhập */}
            {user && (
              <Link
                to={ROUTES.PROFILE_INFO}
                className="text-gray-600 hover:text-emerald-600 font-medium transition-colors"
              >
                Thông tin người dùng
              </Link>
            )}

            {user?.role === ROLES.ADMIN && (
              <Link
                to={ROUTES.ADMIN}
                className="text-rose-600 hover:text-rose-700 font-semibold transition-colors"
              >
                Quản trị viên
              </Link>
            )}
          </div>

          {/* 3. Thanh tìm kiếm nhanh trên Header */}
          <form
            onSubmit={handleSearch}
            className="flex-1 max-w-xs sm:max-w-sm relative"
          >
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm thuốc, dụng cụ y tế..."
              className="w-full pl-3.5 pr-9 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-sm text-gray-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
            />
            <button
              type="submit"
              title="Tìm kiếm"
              className="absolute inset-y-0 right-2.5 flex items-center text-emerald-600 hover:text-emerald-700 font-bold text-sm"
            ></button>
          </form>

          {/* 4. Khu vực Giỏ hàng + User Profile / Nút Đăng nhập bên phải */}
          <div className="flex-shrink-0 flex items-center space-x-4">
            {user ? (
              <>
                {/* Nút Giỏ hàng: CHỈ HIỆN KHI ĐÃ ĐĂNG NHẬP */}
                <Link
                  to={ROUTES.CART}
                  className="relative flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3.5 py-2 rounded-lg text-sm font-semibold border border-emerald-200 transition-colors"
                >
                  <span></span>
                  <span className="hidden sm:inline">Giỏ hàng</span>
                  {cartCount > 0 && (
                    <span className="ml-1 bg-rose-600 text-white text-xs font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                      {cartCount}
                    </span>
                  )}
                </Link>

                {/* Tên và quyền người dùng */}
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    Xin chào,{" "}
                    <span className="text-emerald-700 font-bold">
                      {user.name}
                    </span>
                  </p>
                  <p className="text-xs text-emerald-600 font-semibold">
                    {user.role}
                  </p>
                </div>
              </>
            ) : (
              <>
                <Link
                  to={ROUTES.LOGIN}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-md text-sm font-semibold shadow-sm transition-colors"
                >
                  Đăng nhập
                </Link>

                <Link
                  to={ROUTES.REGISTER}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-md text-sm font-semibold shadow-sm transition-colors"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
