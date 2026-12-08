//* ROUTES: Nơi ghi TẤT CẢ đường dẫn của ứng dụng, để mọi nơi dùng chung 1 chỗ
//* Muốn đổi đường dẫn thì chúng ta chỉ cần sửa ở đây, không phải đi tìm và sửa từng file
//! Tên hằng số viết HOA và nối bằng dấu gạch dưới (UPPER_SNAKE_CASE)
//! để phân biệt với các biến khác là quy ước chung của dự án.
export const ROUTES = {
  HOME: "/", // trang chủ
  LOGIN: "/login", // trang đăng nhập
  REGISTER: "/register", // trang đăng ký
  PROFILE: "/my-profile", // trang cá nhân (cần ĐĂNG NHẬP)
  PROFILE_POSTS: "/my-profile/my-posts", // route con của trang cá nhân
  PROFILE_INFO: "/my-profile/information", // route con của trang cá nhân
  PRODUCTS: "/products", // danh sách sản phẩm
  PRODUCT_DETAIL: "/products/:id", // ":id" là THAM SỐ, ví dụ /products/1, /products/2...
  ADMIN: "/admin", // trang quản trị (cần đăng nhập VÀ có vai trò admin)
  FORBIDDEN: "/403", // trang báo "không có quyền truy cập"
  CART: "/cart",
};
