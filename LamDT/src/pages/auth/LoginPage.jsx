//* Trang (page) chỉ lo việc SẮP XẾP giao diện: tiêu đề + form.
//* Logic đăng nhập nằm trong LoginForm (thuộc features/auth)

// Lấy LoginForm từ "cửa chính" của tính năng auth
import { LoginForm } from "@/features/auth";

// onLogin: hàm do App đưa xuống. LoginPage không dùng, chỉ CHUYỂN TIẾP nó cho LoginForm
// (App -> LoginPage -> LoginForm: truyền props qua nhiều tầng)
export function LoginPage({ onLogin }) {
  return (
    <div>

      {/* truyền onLogin xuống cho LoginForm */}
      <LoginForm onLogin={onLogin} />
    </div>
  );
}
