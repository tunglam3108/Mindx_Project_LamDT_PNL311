import { Link } from "react-router-dom";
import { ROUTES } from "@/constants";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Cột 1: Thương hiệu & Chứng nhận GPP */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white font-extrabold text-base shadow-sm">
                +
              </span>
              <span className="text-xl font-extrabold text-white tracking-tight">
                Medi<span className="text-emerald-400">Care</span>
              </span>
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed">
              Hệ thống nhà thuốc trực tuyến đạt chuẩn GPP. Chuyên cung cấp dược
              phẩm chính hãng, thực phẩm chức năng và thiết bị y tế chất lượng
              cao cho mọi gia đình.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs font-bold text-emerald-400">
              <span>✓</span>
              <span>Đạt chuẩn Thực hành tốt Nhà thuốc (GPP)</span>
            </div>
          </div>

          {/* Cột 2: Liên kết nhanh */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-4">
              Danh mục & Dịch vụ
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="hover:text-emerald-400 transition-colors"
                >
                  Trang chủ MediCare
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.PRODUCTS}
                  className="hover:text-emerald-400 transition-colors"
                >
                  Tủ thuốc trực tuyến
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.CART}
                  className="hover:text-emerald-400 transition-colors"
                >
                  Giỏ hàng & Thanh toán
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.PROFILE}
                  className="hover:text-emerald-400 transition-colors"
                >
                  Tra cứu & Theo dõi đơn hàng
                </Link>
              </li>
            </ul>
          </div>

          {/* Cột 3: Hỗ trợ khách hàng */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-4">
              Chính sách & Hỗ trợ
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>Chính sách đổi trả thuốc trong 30 ngày</li>
              <li>Giao hàng hỏa tốc nội thành 2 giờ</li>
              <li>Bảo mật thông tin & hồ sơ sức khỏe</li>
              <li>Tư vấn dược sĩ chuyên môn miễn phí</li>
            </ul>
          </div>

          {/* Cột 4: Thông tin liên hệ */}
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-4">
              Tổng đài Dược sĩ 24/7
            </h3>
            <div className="space-y-3 text-sm">
              <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/70">
                <p className="text-xs text-slate-400">
                  Tư vấn mua thuốc (Miễn phí)
                </p>
                <p className="text-lg font-extrabold text-emerald-400 mt-0.5">
                  1800 6868
                </p>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                <strong className="text-slate-200">Địa chỉ:</strong> Số 192 Xuân
                Đỉnh, Bắc Từ Liêm, Hà Nội
              </p>
              <p className="text-xs text-slate-400">
                <strong className="text-slate-200">Email:</strong>{" "}
                cskh@medicare-pharmacy.vn
              </p>
            </div>
          </div>
        </div>

        {/* Dòng bản quyền dưới cùng */}
        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© 2026 Hệ thống Nhà thuốc MediCare. Bảo lưu mọi quyền.</p>
          <p>
            Lưu ý: Thực phẩm chức năng không phải là thuốc và không có tác dụng
            thay thế thuốc chữa bệnh.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
