import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/constants";
import {
  DEFAULT_MEDICINE_IMAGE,
  getAllProducts,
} from "@/features/products/services/productService";

const QUICK_CATEGORIES = [
  {
    name: "Thuốc không kê đơn",
    desc: "Giảm đau, hạ sốt, tiêu hóa",
    badge: "Phổ biến",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    name: "Thiết bị y tế",
    desc: "Máy đo huyết áp, nhiệt kế",
    badge: "Chính hãng",
    color: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    name: "Thực phẩm chức năng",
    desc: "Vitamin, tăng đề kháng",
    badge: "Bán chạy",
    color: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    name: "Sơ cứu & Vật tư y tế",
    desc: "Khẩu trang, bông băng y tế",
    badge: "Thiết yếu",
    color: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    name: "Chăm sóc mắt",
    desc: "Nước nhỏ mắt, dưỡng ẩm",
    badge: "Dịu nhẹ",
    color: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  {
    name: "Vệ sinh",
    desc: "Nước muối sinh lý, sát khuẩn",
    badge: "Hằng ngày",
    color: "bg-teal-50 text-teal-700 border-teal-200",
  },
];

export function HomePage({ user }) {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(35);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState("");

  useEffect(() => {
    let active = true;
    getAllProducts()
      .then((list) => {
        if (!active) return;
        setTotalCount(list.length || 35);
        setFeaturedProducts(list.slice(0, 8));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCopyVoucher = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 1. HERO BANNER 2 CỘT HIỆN ĐẠI */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-600 text-white py-14 lg:py-20 px-4 sm:px-6 lg:px-8">
        {/* Họa tiết nền nhẹ */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-900/20 blur-2xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Cột trái: Thông điệp & CTA */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-bold tracking-wide text-emerald-50 mb-5">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              NHÀ THUỐC CHUẨN GPP • GIAO NHANH NỘI THÀNH 2H
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-5">
              Chăm sóc sức khỏe gia đình cùng{" "}
              <span className="text-emerald-200">MediCare</span>
            </h1>

            <p className="text-base sm:text-lg text-emerald-50/90 max-w-2xl mx-auto lg:mx-0 mb-8 leading-relaxed">
              Hệ thống nhà thuốc trực tuyến uy tín cung cấp dược phẩm chính
              hãng, thiết bị y tế đạt chuẩn và đội ngũ Dược sĩ tư vấn tận tâm
              24/7.
            </p>

            <div className="flex flex-col sm:flex-row justify-center lg:justify-start items-center gap-3.5">
              <Link
                to={ROUTES.PRODUCTS}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-emerald-700 hover:bg-emerald-50 font-extrabold py-3.5 px-8 rounded-full shadow-lg transition-transform hover:scale-105"
              >
                <span>Khám phá Tủ thuốc</span>
                <span>→</span>
              </Link>

              {!user ? (
                <Link
                  to={ROUTES.LOGIN}
                  className="w-full sm:w-auto inline-flex items-center justify-center bg-emerald-800/70 hover:bg-emerald-800 text-white border border-emerald-400/50 font-bold py-3.5 px-8 rounded-full transition"
                >
                  Đăng nhập nhận ưu đãi
                </Link>
              ) : (
                <Link
                  to={ROUTES.CART}
                  className="w-full sm:w-auto inline-flex items-center justify-center bg-emerald-800/70 hover:bg-emerald-800 text-white border border-emerald-400/50 font-bold py-3.5 px-8 rounded-full transition"
                >
                  Xem Giỏ hàng của bạn
                </Link>
              )}
            </div>

            {/* 3 Chỉ số niềm tin */}
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0 mt-10 pt-8 border-t border-white/20">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-white">
                  {totalCount}+
                </p>
                <p className="text-xs text-emerald-100 mt-0.5">
                  Dược phẩm & Thiết bị
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-white">
                  100%
                </p>
                <p className="text-xs text-emerald-100 mt-0.5">
                  Nguồn gốc chính hãng
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-white">
                  24/7
                </p>
                <p className="text-xs text-emerald-100 mt-0.5">
                  Dược sĩ hỗ trợ
                </p>
              </div>
            </div>
          </div>

          {/* Cột phải: Thẻ Ưu đãi & Tiện ích nhà thuốc */}
          <div className="lg:col-span-5">
            <div className="bg-white/12 backdrop-blur-md border border-white/25 rounded-3xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-200">
                  Ưu đãi thành viên MediCare
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[11px] font-extrabold">
                  Đang áp dụng
                </span>
              </div>

              {/* Thẻ voucher 1 */}
              <div className="bg-white text-gray-900 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                    MEDICARE10
                  </span>
                  <p className="font-bold text-sm mt-1">
                    Giảm 10% tối đa 50.000đ
                  </p>
                  <p className="text-xs text-gray-500">
                    Áp dụng cho mọi đơn hàng tại Tủ thuốc
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyVoucher("MEDICARE10")}
                  className="shrink-0 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  {copiedCode === "MEDICARE10" ? "Đã lưu!" : "Lưu mã"}
                </button>
              </div>

              {/* Thẻ voucher 2 */}
              <div className="bg-white text-gray-900 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-xs font-extrabold">
                    FREESHIP
                  </span>
                  <p className="font-bold text-sm mt-1">
                    Miễn phí vận chuyển toàn quốc
                  </p>
                  <p className="text-xs text-gray-500">
                    Nhập mã trực tiếp tại bước thanh toán
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyVoucher("FREESHIP")}
                  className="shrink-0 px-3 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold transition cursor-pointer"
                >
                  {copiedCode === "FREESHIP" ? "Đã lưu!" : "Lưu mã"}
                </button>
              </div>

              <div className="pt-1 flex items-center justify-between text-xs text-emerald-100">
                <span>✓ Hỗ trợ thanh toán COD & VietQR</span>
                <Link
                  to={ROUTES.PRODUCTS}
                  className="font-bold underline hover:text-white"
                >
                  Dùng ngay →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DẢI DANH MỤC NỔI BẬT */}
      <section className="max-w-7xl mx-auto pt-14 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">
              Danh mục chăm sóc sức khỏe
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Lựa chọn nhanh nhóm dược phẩm và vật tư y tế phù hợp nhu cầu
            </p>
          </div>
          <Link
            to={ROUTES.PRODUCTS}
            className="text-sm font-bold text-emerald-600 hover:text-emerald-700"
          >
            Xem tất cả danh mục →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {QUICK_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={ROUTES.PRODUCTS}
              className="group bg-white rounded-2xl p-4 border border-gray-100 shadow-xs hover:shadow-md hover:border-emerald-300 transition flex flex-col justify-between"
            >
              <div>
                <span
                  className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${cat.color}`}
                >
                  {cat.badge}
                </span>
                <h3 className="font-extrabold text-gray-900 text-sm mt-3 group-hover:text-emerald-700 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  {cat.desc}
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-600 mt-4 inline-flex items-center gap-1">
                Khám phá <span>→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. SẢN PHẨM NỔI BẬT TRONG TỦ THUỐC */}
      <section className="max-w-7xl mx-auto pt-14 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">
              Sản phẩm nổi bật tại MediCare
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Các dược phẩm và thiết bị y tế được khách hàng tin dùng nhiều nhất
            </p>
          </div>
          <Link
            to={ROUTES.PRODUCTS}
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-sm font-bold transition"
          >
            Xem toàn bộ Tủ thuốc ({totalCount}) →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-gray-100 p-4 h-72 animate-pulse"
              >
                <div className="w-full h-36 bg-gray-100 rounded-xl mb-4" />
                <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((item) => {
              const pid = item.id ?? item._id;
              const isOutOfStock = Number(item.stock) <= 0;

              return (
                <Link
                  key={pid}
                  to={`/products/${pid}`}
                  className="group bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-lg hover:border-emerald-200 transition overflow-hidden flex flex-col justify-between p-4"
                >
                  <div>
                    <div className="relative w-full h-40 bg-emerald-50/40 rounded-xl flex items-center justify-center p-3 mb-3 overflow-hidden">
                      <img
                        src={item.image || DEFAULT_MEDICINE_IMAGE}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_MEDICINE_IMAGE;
                        }}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                      <span
                        className={`absolute top-2.5 right-2.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          isOutOfStock
                            ? "bg-red-100 text-red-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {isOutOfStock ? "Hết hàng" : `Còn ${item.stock}`}
                      </span>
                    </div>

                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                      {item.category}
                    </span>
                    <h3 className="font-bold text-gray-900 text-sm mt-1 line-clamp-2 group-hover:text-emerald-700 transition-colors">
                      {item.name}
                    </h3>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-base font-extrabold text-rose-600">
                      {Number(item.price || 0).toLocaleString("vi-VN")} đ
                    </span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 group-hover:bg-emerald-600 group-hover:text-white px-3 py-1.5 rounded-lg transition-colors">
                      Chi tiết
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. VÌ SAO CHỌN MEDICARE (ĐÃ BỔ SUNG ICON SVG SẮC NÉT) */}
      <section className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Vì sao chọn MediCare?
          </h2>
          <p className="text-gray-500 mt-2 text-sm sm:text-base">
            Cam kết mang lại giá trị sức khỏe và sự an tâm tối đa cho cộng đồng
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-100 text-center hover:shadow-md transition">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-7 h-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-extrabold text-gray-900 mb-2">
              100% Chính hãng
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Mọi sản phẩm đều được kiểm định nghiêm ngặt, nguồn gốc rõ ràng từ
              các hãng dược uy tín trong và ngoài nước.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-100 text-center hover:shadow-md transition">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-7 h-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-extrabold text-gray-900 mb-2">
              Dược sĩ tư vấn 24/7
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Đội ngũ chuyên gia giàu kinh nghiệm luôn sẵn sàng giải đáp thắc
              mắc và hướng dẫn sử dụng thuốc an toàn.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-6 rounded-2xl shadow-xs border border-gray-100 text-center hover:shadow-md transition">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-7 h-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-extrabold text-gray-900 mb-2">
              Giao hàng hỏa tốc
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Hỗ trợ giao thuốc tận nhà nhanh chóng trong vòng 2 giờ tại các khu
              vực nội thành với quy chuẩn bảo quản nghiêm ngặt.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
