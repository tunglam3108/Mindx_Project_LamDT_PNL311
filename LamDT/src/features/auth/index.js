// File: src/features/auth/index.js

// "Cửa chính" của tính năng auth: chỉ export những gì bên ngoài được dùng.
// Bên ngoài chỉ cần viết: import { ProtectedRoute, ROLES } from "@/features/auth"
// Những thứ KHÔNG export ở đây (như hàm login, register, FAKE_USERS) là "chuyện nội bộ" của auth
export { LoginForm, RegisterForm, ProtectedRoute } from "./components"; // các component
export { ROLES } from "./data/users"; // các vai trò, dùng để phân quyền
export { logout, getCurrentUser } from "./services/authService"; // App dùng để đăng xuất và đọc user khi F5
