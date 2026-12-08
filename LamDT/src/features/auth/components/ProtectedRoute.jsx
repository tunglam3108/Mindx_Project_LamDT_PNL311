//* ProtectedRoute = "người gác cổng" đứng trước một trang.
//* Nó kiểm tra 2 câu hỏi trước khi cho vào:
//*   1. XÁC THỰC (Authentication): bạn đã đăng nhập chưa? (bạn LÀ AI?)
//*   2. PHÂN QUYỀN (Authorization): vai trò của bạn có được vào trang này không? (bạn ĐƯỢC LÀM GÌ?)

// Lấy component Navigate từ react-router: khi được vẽ ra, nó tự chuyển người dùng sang đường dẫn khác
import { Navigate } from "react-router-dom";
// Lấy bảng đường dẫn
import { ROUTES } from "@/constants";

// Tạo component ProtectedRoute (route được bảo vệ), nhận 3 props:
// user        : người đang đăng nhập (null nếu chưa đăng nhập)
// allowedRoles: danh sách vai trò được vào, ví dụ ["admin"]. Không truyền = ai đăng nhập cũng được vào
// children    : giao diện cần bảo vệ (nằm giữa thẻ mở và thẻ đóng khi dùng component này)
//               Ví dụ: <ProtectedRoute user={user}><ProfilePage /></ProtectedRoute>
//               thì children chính là <ProfilePage />
export function ProtectedRoute({ user, allowedRoles, children }) {
  // 1. XÁC THỰC: chưa đăng nhập (user là null) -> chuyển sang trang đăng nhập.
  // replace: thay thế đường dẫn hiện tại trong lịch sử, để nút Back không quay lại trang bị chặn
  // (nếu không có replace, bấm Back sẽ quay lại trang bị chặn -> lại bị đẩy sang /login -> lặp mãi)
  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  // 2. PHÂN QUYỀN: chỉ kiểm tra khi có truyền allowedRoles.
  // allowedRoles.includes(user.role): danh sách cho phép có chứa vai trò của user không?
  // Ví dụ: allowedRoles = ["admin"], user.role = "user" -> includes trả về false -> bị chặn
  // -> chuyển sang trang "không có quyền" (403)
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />;
  }

  // Qua được cả 2 bước thì cho xem: trả về giao diện được bảo vệ
  return children;
}
