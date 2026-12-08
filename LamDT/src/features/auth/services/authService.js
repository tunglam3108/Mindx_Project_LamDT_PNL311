// File: src/features/auth/services/authService.js
import { FAKE_USERS, ROLES } from "../data/users";

// Ngăn kéo lưu người dùng đang đăng nhập hiện tại
const STORAGE_KEY = "currentUser";

// Ngăn kéo CHỈ lưu danh sách tài khoản do người dùng tự đăng ký
const REGISTERED_USERS_KEY = "registeredUsers";

// Hàm hỗ trợ: Lấy danh sách tài khoản tự đăng ký từ localStorage
function getRegisteredUsers() {
  try {
    const data = JSON.parse(localStorage.getItem(REGISTERED_USERS_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// Hàm hỗ trợ: Gộp tài khoản mặc định trong code (FAKE_USERS) + tài khoản tự đăng ký
function getAllUsers() {
  return [...FAKE_USERS, ...getRegisteredUsers()];
}

// ĐĂNG KÝ: Chỉ lưu tài khoản mới vào localStorage (tài khoản mặc định giữ nguyên trong code)
export function register(username, password, name = "", email = "") {
  const allUsers = getAllUsers();

  // 1. Kiểm tra trùng tên với CẢ tài khoản cứng (admin, lam...) LẪN tài khoản đã đăng ký
  const isExisted = allUsers.some(
    (u) => u.username.toLowerCase() === username.trim().toLowerCase(),
  );
  if (isExisted) return null;

  // 2. Tạo tài khoản mới với quyền mặc định là USER (có kèm email)
  const newUserRecord = {
    id: Date.now(),
    username: username.trim(),
    password: password,
    name: name.trim() || username.trim(),
    email: email.trim(),
    role: ROLES.USER,
  };

  // 3. Chỉ lưu danh sách người dùng tự đăng ký vào localStorage
  const updatedRegisteredUsers = [...getRegisteredUsers(), newUserRecord];
  localStorage.setItem(
    REGISTERED_USERS_KEY,
    JSON.stringify(updatedRegisteredUsers),
  );

  return {
    id: newUserRecord.id,
    username: newUserRecord.username,
    name: newUserRecord.name,
    email: newUserRecord.email,
    role: newUserRecord.role,
  };
}

// ĐĂNG NHẬP: Tìm trong cả tài khoản cứng (FAKE_USERS) lẫn tài khoản đăng ký trong localStorage
export function login(username, password) {
  const allUsers = getAllUsers();

  const found = allUsers.find(
    (u) => u.username === username && u.password === password,
  );

  if (!found) return null;

  // Lưu thông tin phiên đăng nhập vào localStorage (kèm email & role)
  const user = {
    id: found.id,
    username: found.username,
    name: found.name,
    email: found.email || `${found.username}@medicare.vn`, // Dự phòng email cho các tài khoản cứng trong FAKE_USERS
    role: found.role,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return user;
}

// Đăng xuất
export function logout() {
  localStorage.removeItem(STORAGE_KEY);
}

// Lấy thông tin người dùng đang đăng nhập
export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}
