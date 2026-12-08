//! 403 là mã lỗi HTTP: đã biết bạn là ai (đã đăng nhập) nhưng bạn KHÔNG CÓ QUYỀN vào trang này.
//! Khác với 401: chưa đăng nhập (chưa biết bạn là ai).
//* ProtectedRoute sẽ chuyển người dùng tới trang này khi vai trò của họ không được phép

export function ForbiddenPage() {
  return (
    <div>
      <h1>403 - BẠN KHÔNG CÓ QUYỀN TRUY CẬP TRANG NÀY</h1>
    </div>
  );
}
