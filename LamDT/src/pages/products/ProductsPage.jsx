import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getAllProducts } from "../../features/products/services/productService";

const SYMPTOM_PRESETS = [
  {
    label: "Sốt & Đau đầu",
    keywords: ["panadol", "efferalgan", "hapacol", "ha sot"],
  },
  {
    label: "Ho & Đau rát họng",
    keywords: ["ho", "hong", "dom", "bo phe", "prospan", "acemuc"],
  },
  {
    label: "Mỏi & Khô mắt",
    keywords: ["mat", "rohto", "systane", "eyemiru", "wit"],
  },
  {
    label: "Sơ cứu vết thương",
    keywords: ["bang", "gac", "povidone", "so cuu", "con"],
  },
  {
    label: "Tăng đề kháng",
    keywords: ["vitamin", "kem", "omega", "centrum", "canxi"],
  },
];

export function ProductsPage({ user }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [selectedType, setSelectedType] = useState("Tất cả");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [activeSymptom, setActiveSymptom] = useState("");
  const [onlyWishlist, setOnlyWishlist] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Wishlist lưu theo user
  const wishlistKey = `medicare_wishlist_${user?.id || user?.email || "guest"}`;
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(wishlistKey) || "[]");
    } catch {
      return [];
    }
  });

  // So sánh tối đa 3 sản phẩm
  const [compareIds, setCompareIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const searchTerm = searchParams.get("q") || "";

  useEffect(() => {
    try {
      setWishlist(JSON.parse(localStorage.getItem(wishlistKey) || "[]"));
    } catch {
      setWishlist([]);
    }
  }, [wishlistKey]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getAllProducts();
        setProducts(data);
      } catch (err) {
        setError(err.message || "Lỗi khi tải danh sách sản phẩm.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const toggleWishlist = (e, productId) => {
    e.stopPropagation();
    const idStr = String(productId);
    const updated = wishlist.includes(idStr)
      ? wishlist.filter((id) => id !== idStr)
      : [...wishlist, idStr];
    setWishlist(updated);
    localStorage.setItem(wishlistKey, JSON.stringify(updated));
  };

  const toggleCompare = (e, productId) => {
    e.stopPropagation();
    const idStr = String(productId);
    setCompareIds((prev) => {
      if (prev.includes(idStr)) return prev.filter((id) => id !== idStr);
      if (prev.length >= 3) return [...prev.slice(1), idStr];
      return [...prev, idStr];
    });
  };

  const categories = [
    "Tất cả",
    ...new Set(products.map((i) => i.category).filter(Boolean)),
  ];
  const types = [
    "Tất cả",
    ...new Set(products.map((i) => i.type).filter(Boolean)),
  ];

  const normalizeText = (text = "") =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const filteredProducts = products
    .filter((item) => {
      const idStr = String(item.id ?? item._id);
      const price = Number(item.price || 0);

      if (onlyWishlist && !wishlist.includes(idStr)) return false;
      if (selectedCategory !== "Tất cả" && item.category !== selectedCategory)
        return false;
      if (selectedType !== "Tất cả" && item.type !== selectedType) return false;

      if (priceRange === "under100" && price >= 100000) return false;
      if (priceRange === "100to500" && (price < 100000 || price > 500000))
        return false;
      if (priceRange === "over500" && price <= 500000) return false;

      const haystack = normalizeText(
        `${item.name} ${item.desc} ${item.category} ${item.type}`,
      );

      if (activeSymptom) {
        const preset = SYMPTOM_PRESETS.find((s) => s.label === activeSymptom);
        if (preset && !preset.keywords.some((kw) => haystack.includes(kw)))
          return false;
      }

      const keyword = normalizeText(searchTerm.trim());
      if (keyword && !haystack.includes(keyword)) return false;

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc")
        return Number(a.price || 0) - Number(b.price || 0);
      if (sortBy === "price-desc")
        return Number(b.price || 0) - Number(a.price || 0);
      if (sortBy === "name-asc")
        return (a.name || "").localeCompare(b.name || "", "vi");
      return 0;
    });

  const comparedProducts = products.filter((p) =>
    compareIds.includes(String(p.id ?? p._id)),
  );

  const resetAllFilters = () => {
    setSearchParams({});
    setSelectedCategory("Tất cả");
    setSelectedType("Tất cả");
    setPriceRange("all");
    setSortBy("default");
    setActiveSymptom("");
    setOnlyWishlist(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-1">
            Danh mục sản phẩm y tế
          </h1>
          <p className="text-gray-500 text-sm">
            Dữ liệu dược phẩm & thiết bị y tế được đồng bộ trực tiếp từ hệ thống
          </p>
        </div>

        <button
          onClick={() => setOnlyWishlist((prev) => !prev)}
          className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors flex items-center gap-2 ${
            onlyWishlist
              ? "bg-rose-50 border-rose-300 text-rose-600"
              : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
          }`}
        >
          <span>{onlyWishlist ? "♥" : "♡"}</span>
          <span>Yêu thích ({wishlist.length})</span>
        </button>
      </div>

      {/* GỢI Ý NHANH THEO TRIỆU CHỨNG */}
      {!loading && !error && (
        <div className="bg-emerald-50/70 border border-emerald-100 rounded-2xl p-4 mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2.5">
            Gợi ý nhanh theo triệu chứng & nhu cầu:
          </p>
          <div className="flex flex-wrap gap-2">
            {SYMPTOM_PRESETS.map((s) => (
              <button
                key={s.label}
                onClick={() =>
                  setActiveSymptom((prev) => (prev === s.label ? "" : s.label))
                }
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  activeSymptom === s.label
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* BỘ LỌC ĐA CHIỀU & SẮP XẾP */}
      {!loading && !error && (
        <div className="bg-white border border-gray-100 shadow-xs rounded-2xl p-4 mb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                Danh mục
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:border-emerald-500"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                Phân loại
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:border-emerald-500"
              >
                {types.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                Khoảng giá
              </label>
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:border-emerald-500"
              >
                <option value="all">Tất cả mức giá</option>
                <option value="under100">Dưới 100.000 đ</option>
                <option value="100to500">100.000 đ – 500.000 đ</option>
                <option value="over500">Trên 500.000 đ</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                Sắp xếp theo
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:border-emerald-500"
              >
                <option value="default">Mặc định</option>
                <option value="price-asc">Giá: Thấp đến Cao</option>
                <option value="price-desc">Giá: Cao đến Thấp</option>
                <option value="name-asc">Tên sản phẩm: A → Z</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
            <span>
              Hiển thị{" "}
              <strong className="text-gray-900">
                {filteredProducts.length}
              </strong>{" "}
              / {products.length} sản phẩm
            </span>
            {(searchTerm ||
              selectedCategory !== "Tất cả" ||
              selectedType !== "Tất cả" ||
              priceRange !== "all" ||
              sortBy !== "default" ||
              activeSymptom ||
              onlyWishlist) && (
              <button
                onClick={resetAllFilters}
                className="text-rose-600 hover:text-rose-700 font-bold underline"
              >
                Xóa tất cả bộ lọc
              </button>
            )}
          </div>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-emerald-600 mb-4"></div>
          <p className="text-gray-500">Đang tải danh sách sản phẩm...</p>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-6 rounded-xl text-center">
          <p className="font-bold text-lg mb-1">Đã xảy ra lỗi</p>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-gray-600 font-medium mb-3">
                Không tìm thấy sản phẩm nào phù hợp với bộ lọc hiện tại.
              </p>
              <button
                onClick={resetAllFilters}
                className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 underline"
              >
                Đặt lại bộ lọc & hiển thị tất cả
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((item) => {
                const productId = item.id ?? item._id;
                const idStr = String(productId);
                const isFav = wishlist.includes(idStr);
                const isCompared = compareIds.includes(idStr);

                return (
                  <div
                    key={productId}
                    onClick={() => navigate(`/products/${productId}`)}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col cursor-pointer group relative"
                  >
                    {/* Nút Yêu thích & So sánh góc trên */}
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => toggleCompare(e, productId)}
                        title="Thêm vào so sánh"
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold shadow-xs border transition-colors ${
                          isCompared
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white/90 text-gray-600 border-gray-200 hover:bg-blue-50"
                        }`}
                      >
                        {isCompared ? "✓ So sánh" : "+ So sánh"}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => toggleWishlist(e, productId)}
                        title={isFav ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-base shadow-xs border transition-colors ${
                          isFav
                            ? "bg-rose-50 border-rose-200 text-rose-600"
                            : "bg-white/90 border-gray-200 text-gray-400 hover:text-rose-500"
                        }`}
                      >
                        {isFav ? "♥" : "♡"}
                      </button>
                    </div>

                    <div className="h-48 bg-emerald-50 flex items-center justify-center overflow-hidden p-4">
                      {item.image &&
                      (item.image.startsWith("http") ||
                        item.image.startsWith("/")) ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-contain group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <span className="text-sm text-emerald-700 font-medium">
                          {item.image || "Chưa có hình ảnh"}
                        </span>
                      )}
                    </div>

                    <div className="p-5 flex flex-col flex-grow">
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {item.category && (
                          <span className="bg-emerald-100 text-emerald-700 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                            {item.category}
                          </span>
                        )}
                        {item.type && (
                          <span className="bg-blue-100 text-blue-700 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                            {item.type}
                          </span>
                        )}
                      </div>

                      <h2 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-emerald-600 transition-colors">
                        {item.name}
                      </h2>

                      <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-grow">
                        {item.desc}
                      </p>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-auto">
                        <span className="text-lg font-extrabold text-rose-600">
                          {Number(item.price || 0).toLocaleString("vi-VN")} đ
                        </span>
                        <span className="text-sm font-semibold text-emerald-600 group-hover:translate-x-1 transition-transform">
                          Chi tiết →
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* THANH NỔI SO SÁNH SẢN PHẨM Ở ĐÁY MÀN HÌNH */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-4 max-w-xl w-[92%]">
          <div className="flex-grow text-xs">
            <span className="font-bold text-emerald-400">
              Đang chọn so sánh ({compareIds.length}/3):
            </span>{" "}
            <span className="text-gray-300 line-clamp-1">
              {comparedProducts.map((p) => p.name).join(" • ")}
            </span>
          </div>
          <button
            onClick={() => setShowCompareModal(true)}
            disabled={compareIds.length < 2}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 disabled:text-gray-400 text-white text-xs font-bold px-3.5 py-2 rounded-xl shrink-0"
          >
            So sánh ngay
          </button>
          <button
            onClick={() => setCompareIds([])}
            className="text-gray-400 hover:text-white text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* MODAL BẢNG SO SÁNH CHI TIẾT */}
      {showCompareModal && comparedProducts.length >= 2 && (
        <div
          onClick={() => setShowCompareModal(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-4xl w-full p-6 max-h-[85vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100">
              <h3 className="text-xl font-extrabold text-gray-900">
                So sánh sản phẩm y tế
              </h3>
              <button
                onClick={() => setShowCompareModal(false)}
                className="text-gray-400 hover:text-gray-700 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="py-3 px-3 text-gray-500 font-bold w-32">
                      Tiêu chí
                    </th>
                    {comparedProducts.map((p) => (
                      <th
                        key={p.id}
                        className="py-3 px-3 font-extrabold text-gray-900"
                      >
                        {p.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-600">
                      Hình ảnh
                    </td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        <div className="h-24 w-24 bg-emerald-50 rounded-xl p-2 flex items-center justify-center">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-600">
                      Giá bán
                    </td>
                    {comparedProducts.map((p) => (
                      <td
                        key={p.id}
                        className="py-3 px-3 font-extrabold text-rose-600 text-base"
                      >
                        {Number(p.price || 0).toLocaleString("vi-VN")} đ
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-600">
                      Danh mục
                    </td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-gray-700">
                        {p.category}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-600">
                      Công dụng
                    </td>
                    {comparedProducts.map((p) => (
                      <td
                        key={p.id}
                        className="py-3 px-3 text-gray-600 leading-relaxed"
                      >
                        {p.desc}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 font-bold text-gray-600">
                      Cách dùng
                    </td>
                    {comparedProducts.map((p) => (
                      <td
                        key={p.id}
                        className="py-3 px-3 text-gray-600 leading-relaxed"
                      >
                        {p.usage}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
