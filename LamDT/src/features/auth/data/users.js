// File: src/features/auth/data/users.js
//* Danh sách tài khoản GIẢ (thay cho database ở backend).
//! Chỉ dùng để học. Ứng dụng thật KHÔNG BAO GIỜ để mật khẩu trong code frontend,
//! vì ai mở trình duyệt (F12) cũng xem được.

// ROLES: các vai trò (role) trong ứng dụng.
// Viết thành hằng số để dùng ROLES.ADMIN thay vì gõ chuỗi "admin" ở nhiều nơi.
// Nếu gõ sai ROLES.ADMNI thì VS Code sẽ báo ngay, còn gõ sai chuỗi "admni" thì không ai báo.
export const ROLES = {
  ADMIN: "admin", // quản trị viên: vào được mọi trang
  USER: "user", // người dùng thường: không vào được trang quản trị
};

// FAKE_USERS: mảng các tài khoản. Mỗi tài khoản là 1 object gồm:
// id      : mã số riêng của mỗi người (không trùng nhau)
// username: tên đăng nhập
// password: mật khẩu
// name    : tên hiển thị trên Header
// role    : vai trò, dùng để PHÂN QUYỀN (ai được vào trang nào)
export const FAKE_USERS = [
  { id: 1, username: "admin", password: "123", name: "Quản trị viên", role: ROLES.ADMIN },
];
