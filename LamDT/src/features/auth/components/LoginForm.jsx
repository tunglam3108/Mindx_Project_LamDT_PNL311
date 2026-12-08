//* Form đăng nhập: nhận tên + mật khẩu, kiểm tra, rồi báo cho App biết ai vừa đăng nhập

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants";
import { login } from "../services/authService";

export function LoginForm({ onLogin }) {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (event) => {
    event.preventDefault();

    const user = login(username, password);
    if (!user) {
      setError("Sai tên đăng nhập hoặc mật khẩu");
      return;
    }

    onLogin(user);
    navigate(ROUTES.HOME);
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    // Bọc toàn bộ form trong một div để tạo layout thẻ (card) ở giữa trang
    <div className="flex justify-center items-center py-12">
      <form
        onSubmit={handleLogin}
        className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border-t-4 border-emerald-500"
      >
        {/* Tiêu đề form */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-4">
            <span className="text-3xl">💊</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">
            Đăng nhập MediCare
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            Vui lòng đăng nhập để tiếp tục
          </p>
        </div>

        {/* Khu vực hiển thị lỗi */}
        {error && (
          <div className="mb-6 p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-600 text-sm font-medium text-center">
            {error}
          </div>
        )}

        {/* Các ô nhập liệu */}
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên đăng nhập
            </label>
            <input
              placeholder="Nhập tên tài khoản..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mật khẩu
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>
        </div>

        {/* Các nút bấm */}
        <div className="mt-8 space-y-3">
          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-md transition-colors"
          >
            Đăng nhập
          </button>

          <button
            type="button"
            onClick={handleBack}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 px-4 rounded-lg transition-colors"
          >
            Quay lại
          </button>
        </div>

        {/* Dòng chuyển sang trang đăng ký nếu chưa có tài khoản */}
        <div className="mt-6 pt-5 border-t border-gray-100 text-center text-sm text-gray-600">
          Chưa có tài khoản?{" "}
          <Link
            to={ROUTES.REGISTER || "/register"}
            className="font-semibold text-emerald-600 hover:text-emerald-700 hover:underline transition-colors"
          >
            Đăng ký ngay
          </Link>
        </div>
      </form>
    </div>
  );
}
