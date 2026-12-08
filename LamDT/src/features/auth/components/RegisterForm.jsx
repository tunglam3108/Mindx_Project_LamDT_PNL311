// File: src/features/auth/components/RegisterForm.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ROUTES } from "@/constants";
import { register } from "../services/authService";

export function RegisterForm() {
  const navigate = useNavigate();

  const [name, setName] = useState(""); // Tên hiển thị trên Header
  const [username, setUsername] = useState(""); // Tên đăng nhập
  const [email, setEmail] = useState(""); // Email đăng ký
  const [password, setPassword] = useState(""); // Mật khẩu
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdUser, setCreatedUser] = useState(null);

  const handleRegister = (event) => {
    event.preventDefault();
    setError("");

    // 1. Kiểm tra nhập liệu cơ bản
    if (!name.trim() || !username.trim() || !email.trim() || !password.trim()) {
      setError(
        "Vui lòng nhập đầy đủ tên hiển thị, tên đăng nhập, email và mật khẩu",
      );
      return;
    }

    if (!email.includes("@")) {
      setError("Email không hợp lệ");
      return;
    }

    if (password.length < 3) {
      setError("Mật khẩu phải có ít nhất 3 ký tự");
      return;
    }

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }

    // 2. Gọi service đăng ký: (username, password, name, email)
    const newUser = register(username, password, name, email);
    if (!newUser) {
      setError("Tên đăng nhập đã tồn tại, vui lòng chọn tên khác");
      return;
    }

    // 3. Lưu user vừa tạo và bật Modal đăng ký thành công
    setCreatedUser(newUser);
    setShowSuccessModal(true);
  };

  const handleConfirmSuccess = () => {
    setShowSuccessModal(false);
    navigate(ROUTES.LOGIN);
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="flex justify-center items-center py-12 relative">
      <form
        onSubmit={handleRegister}
        className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border-t-4 border-emerald-500"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-4">
            <span className="text-3xl">💊</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">
            Đăng ký tài khoản MediCare
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            Tạo tài khoản mới để sử dụng dịch vụ
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-600 text-sm font-medium text-center">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên hiển thị
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Nguyễn Văn A"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên đăng nhập
            </label>
            <input
              type="text"
              placeholder="Chọn tên tài khoản..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              placeholder="Ví dụ: nguyenvana@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Xác nhận mật khẩu
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-md transition-colors cursor-pointer"
          >
            Đăng ký
          </button>

          <button
            type="button"
            onClick={handleBack}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 px-4 rounded-lg transition-colors cursor-pointer"
          >
            Quay lại
          </button>
        </div>

        <p className="text-center text-sm text-gray-600 mt-6">
          Đã có tài khoản?{" "}
          <Link
            to={ROUTES.LOGIN}
            className="text-emerald-600 hover:text-emerald-700 font-semibold"
          >
            Đăng nhập ngay
          </Link>
        </p>
      </form>

      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-100 mb-4">
              <span className="text-3xl text-emerald-600">✓</span>
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Đăng ký thành công!
            </h3>
            <p className="text-gray-600 text-sm mb-2">
              Chào mừng{" "}
              <span className="font-semibold text-emerald-600">
                {createdUser?.name}
              </span>{" "}
              đến với MediCare!
            </p>
            <p className="text-gray-500 text-xs mb-1">
              Tên đăng nhập:{" "}
              <span className="font-medium text-gray-700">
                {createdUser?.username}
              </span>
            </p>
            <p className="text-gray-500 text-xs mb-6">
              Email:{" "}
              <span className="font-medium text-gray-700">
                {createdUser?.email}
              </span>
            </p>

            <button
              type="button"
              onClick={handleConfirmSuccess}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow transition-colors cursor-pointer"
            >
              Đến trang đăng nhập
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
