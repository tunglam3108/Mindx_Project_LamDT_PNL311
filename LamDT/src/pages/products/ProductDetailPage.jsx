import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants";
import {
  getProductById,
  getAllProducts,
} from "../../features/products/services/productService";

export function ProductDetailPage({ user, cartItems = [], onAddToCart }) {
  const params = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State Đánh giá & Hỏi đáp (Reviews & Q&A)
  const [reviews, setReviews] = useState([]);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [commentType, setCommentType] = useState("review"); // "review" | "qa"

  // Kiểm tra dị ứng cá nhân từ hồ sơ
  const allergyStorageKey = `medicare_allergies_${user?.id || user?.email || "guest"}`;
  const userAllergies = (() => {
    try {
      return JSON.parse(localStorage.getItem(allergyStorageKey) || "[]");
    } catch {
      return [];
    }
  })();

  // Số liệu tồn kho ẩn
  const soldCounts = JSON.parse(
    localStorage.getItem("medicare_sold_counts") || "{}",
  );
  const alreadySold = Number(soldCounts[String(product?.id)]) || 0;
  const maxStock = Math.max(0, Number(product?.stock ?? 0) - alreadySold);

  const existingInCart = cartItems.find(
    (item) => String(item.id) === String(product?.id),
  );
  const inCartQty = existingInCart ? existingInCart.quantity : 0;
  const remainingStock = Math.max(0, maxStock - inCartQty);

  useEffect(() => {
    const fetchProductDetail = async () => {
      setLoading(true);
      setError(null);
      setQuantity(1);
      setShowSuccessModal(false);

      try {
        const [currentProduct, allProducts] = await Promise.all([
          getProductById(params.id),
          getAllProducts(),
        ]);

        setProduct(currentProduct);

        // 1. Lưu & đọc danh sách Sản phẩm đã xem gần đây
        const recentKey = "medicare_recently_viewed";
        const prevRecent = JSON.parse(localStorage.getItem(recentKey) || "[]");
        const updatedRecent = [
          currentProduct,
          ...prevRecent.filter(
            (item) => String(item.id) !== String(currentProduct.id),
          ),
        ].slice(0, 5);
        localStorage.setItem(recentKey, JSON.stringify(updatedRecent));
        setRecentProducts(
          updatedRecent.filter(
            (item) => String(item.id) !== String(currentProduct.id),
          ),
        );

        // 2. Đọc Đánh giá & Hỏi đáp của sản phẩm này
        const reviewKey = `medicare_reviews_${currentProduct.id}`;
        const savedReviews = JSON.parse(
          localStorage.getItem(reviewKey) || "[]",
        );
        setReviews(savedReviews);

        // 3. Lọc sản phẩm liên quan
        const sameGroup = allProducts.filter(
          (item) =>
            String(item.id) !== String(currentProduct.id) &&
            (item.category === currentProduct.category ||
              item.type === currentProduct.type),
        );
        const otherProducts = allProducts.filter(
          (item) =>
            String(item.id) !== String(currentProduct.id) &&
            !sameGroup.some((s) => String(s.id) === String(item.id)),
        );
        setRelatedProducts([...sameGroup, ...otherProducts].slice(0, 4));
      } catch (err) {
        setError(err.message || "Lỗi tải chi tiết sản phẩm.");
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetail();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [params.id]);

  const handleDecrease = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  const handleIncrease = () =>
    setQuantity((prev) => (prev < remainingStock ? prev + 1 : prev));

  const handleAddToCart = () => {
    if (!product || remainingStock <= 0) return;
    if (!user) {
      navigate(ROUTES.LOGIN);
      return;
    }
    const safeQty = Math.min(quantity, remainingStock);
    onAddToCart?.(product, safeQty);
    setQuantity(1);
    setShowSuccessModal(true);
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!user) {
      navigate(ROUTES.LOGIN);
      return;
    }
    if (!commentInput.trim() || !product) return;

    const newEntry = {
      id: Date.now(),
      author: user.name || "Thành viên MediCare",
      type: commentType,
      rating: commentType === "review" ? ratingInput : null,
      content: commentInput.trim(),
      createdAt: new Date().toLocaleDateString("vi-VN"),
    };

    const updated = [newEntry, ...reviews];
    setReviews(updated);
    localStorage.setItem(
      `medicare_reviews_${product.id}`,
      JSON.stringify(updated),
    );
    setCommentInput("");
    setRatingInput(5);
  };

  // Kiểm tra cảnh báo dị ứng trùng khớp với sản phẩm hiện tại
  const matchedAllergies = product
    ? userAllergies.filter((alg) =>
        `${product.name} ${product.desc}`
          .toLowerCase()
          .includes(alg.toLowerCase()),
      )
    : [];

  // Cảnh báo dược lý tự động cho thuốc không kê đơn / thuốc hô hấp
  const needsPharmaWarning =
    product &&
    (product.category === "Thuốc không kê đơn" ||
      product.category === "Thuốc hô hấp" ||
      product.category === "Chăm sóc mắt");

  const reviewOnly = reviews.filter((r) => r.type === "review");
  const avgRating =
    reviewOnly.length > 0
      ? (
          reviewOnly.reduce((sum, r) => sum + Number(r.rating || 5), 0) /
          reviewOnly.length
        ).toFixed(1)
      : null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* MODAL THÔNG BÁO THÊM GIỎ HÀNG THÀNH CÔNG */}
      {showSuccessModal && product && (
        <div
          onClick={() => setShowSuccessModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl border border-gray-100 max-w-md w-full p-6 text-center"
          >
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
              ✓
            </div>
            <h3 className="text-xl font-extrabold text-gray-900 mb-2">
              Đã thêm vào giỏ hàng!
            </h3>
            <p className="text-sm text-gray-600 mb-6 leading-relaxed">
              Sản phẩm{" "}
              <span className="font-bold text-gray-900">"{product.name}"</span>{" "}
              đã được thêm vào giỏ hàng của bạn.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setShowSuccessModal(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-2.5 px-4 rounded-xl transition-colors"
              >
                Tiếp tục xem
              </button>
              <button
                onClick={() => navigate(ROUTES.CART)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm transition-colors"
              >
                Đến giỏ hàng →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KHUNG CHI TIẾT SẢN PHẨM CHÍNH */}
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-md border border-gray-100">
        {loading && (
          <div className="flex flex-col items-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-emerald-600 mb-4"></div>
            <p className="text-gray-500">Đang tải thông tin sản phẩm...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-10">
            <h2 className="text-xl font-bold text-gray-800 mb-2">{error}</h2>
            <button
              onClick={() => navigate(-1)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Quay lại cửa hàng
            </button>
          </div>
        )}

        {!loading && !error && product && (
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-full md:w-1/3 bg-emerald-50 rounded-xl flex items-center justify-center min-h-[250px] p-4 overflow-hidden">
              {product.image &&
              (product.image.startsWith("http") ||
                product.image.startsWith("/")) ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="max-h-64 w-full object-contain"
                />
              ) : (
                <span className="text-sm text-emerald-700 font-medium">
                  {product.image || "Chưa có hình ảnh"}
                </span>
              )}
            </div>

            <div className="w-full md:w-2/3 flex flex-col">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {product.category && (
                  <span className="bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider py-1 px-3 rounded-full">
                    {product.category}
                  </span>
                )}
                {product.type && (
                  <span className="bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider py-1 px-3 rounded-full">
                    Loại: {product.type}
                  </span>
                )}
                {avgRating && (
                  <span className="bg-amber-100 text-amber-800 text-xs font-bold py-1 px-3 rounded-full">
                    ★ {avgRating} ({reviewOnly.length} đánh giá)
                  </span>
                )}
                {maxStock <= 0 && (
                  <span className="bg-rose-100 text-rose-700 text-xs font-bold py-1 px-3 rounded-full">
                    Hết hàng
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
                {product.name}
              </h1>

              <p className="text-2xl font-bold text-rose-600 mb-5 pb-5 border-b border-gray-100">
                {Number(product.price || 0).toLocaleString("vi-VN")} đ
              </p>

              {/* CẢNH BÁO DỊ ỨNG CÁ NHÂN (NẾU TRÙNG HỒ SƠ) */}
              {matchedAllergies.length > 0 && (
                <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs leading-relaxed">
                  <strong className="block text-sm font-extrabold mb-1">
                    ⚠️ Cảnh báo dị ứng từ hồ sơ sức khỏe của bạn!
                  </strong>
                  Sản phẩm này có chứa thành phần trùng với danh sách dị ứng bạn
                  đã lưu: <strong>{matchedAllergies.join(", ")}</strong>. Vui
                  lòng tham khảo ý kiến bác sĩ/dược sĩ trước khi sử dụng.
                </div>
              )}

              <div className="space-y-4 text-gray-600 mb-5 flex-grow">
                <div>
                  <strong className="text-gray-900 block mb-1">
                    Mô tả sản phẩm:
                  </strong>
                  <p className="leading-relaxed">{product.desc}</p>
                </div>

                {product.usage && (
                  <div>
                    <strong className="text-gray-900 block mb-1">
                      Hướng dẫn sử dụng:
                    </strong>
                    <p className="leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">
                      {product.usage}
                    </p>
                  </div>
                )}

                {needsPharmaWarning && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                    <strong>Lưu ý dược lý:</strong> Đọc kỹ hướng dẫn sử dụng
                    trước khi dùng. Không dùng quá liều khuyến cáo; tham khảo ý
                    kiến dược sĩ nếu đang mang thai, cho con bú hoặc dùng chung
                    thuốc khác.
                  </div>
                )}
              </div>

              {/* BỘ CHỌN SỐ LƯỢNG MUA & TẠM TÍNH */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-4 mb-5 border-t border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <span className="font-bold text-gray-900">Số lượng:</span>
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white">
                    <button
                      type="button"
                      onClick={handleDecrease}
                      disabled={quantity <= 1 || remainingStock <= 0}
                      className="w-10 h-10 flex items-center justify-center text-lg font-bold text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={remainingStock || 1}
                      disabled={remainingStock <= 0}
                      value={remainingStock > 0 ? quantity : 0}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!val || val < 1) setQuantity(1);
                        else if (val > remainingStock)
                          setQuantity(remainingStock);
                        else setQuantity(val);
                      }}
                      className="w-14 h-10 text-center font-bold text-gray-900 border-x border-gray-300 focus:outline-none disabled:bg-gray-50 disabled:text-gray-400"
                    />
                    <button
                      type="button"
                      onClick={handleIncrease}
                      disabled={
                        quantity >= remainingStock || remainingStock <= 0
                      }
                      className="w-10 h-10 flex items-center justify-center text-lg font-bold text-emerald-700 hover:bg-emerald-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="text-sm text-gray-600">
                  Tạm tính:{" "}
                  <span className="text-lg font-extrabold text-rose-600">
                    {(
                      Number(product.price || 0) *
                      (remainingStock > 0 ? quantity : 0)
                    ).toLocaleString("vi-VN")}{" "}
                    đ
                  </span>
                </div>
              </div>

              {/* NÚT HÀNH ĐỘNG */}
              <div className="flex flex-col sm:flex-row gap-3 mt-auto">
                <button
                  onClick={handleAddToCart}
                  disabled={remainingStock <= 0}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors text-center"
                >
                  {maxStock <= 0
                    ? "Hết hàng"
                    : remainingStock <= 0
                      ? "Đã đạt giới hạn tồn kho"
                      : "Thêm vào giỏ hàng"}
                </button>
                <button
                  onClick={() => navigate(-1)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 px-6 rounded-lg transition-colors text-center"
                >
                  Trở về
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* KHU VỰC ĐÁNH GIÁ & HỎI ĐÁP DƯỢC SĨ */}
      {!loading && !error && product && (
        <div className="mt-10 bg-white p-6 md:p-8 rounded-2xl shadow-xs border border-gray-100">
          <h2 className="text-xl font-extrabold text-gray-900 mb-1">
            Đánh giá & Hỏi đáp sản phẩm
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Chia sẻ trải nghiệm sử dụng hoặc đặt câu hỏi cho dược sĩ MediCare
          </p>

          <form
            onSubmit={handleSubmitReview}
            className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6 space-y-3"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex rounded-lg overflow-hidden border border-gray-300 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setCommentType("review")}
                  className={`px-3 py-1.5 ${
                    commentType === "review"
                      ? "bg-emerald-600 text-white"
                      : "bg-white text-gray-600"
                  }`}
                >
                  Đánh giá sản phẩm
                </button>
                <button
                  type="button"
                  onClick={() => setCommentType("qa")}
                  className={`px-3 py-1.5 ${
                    commentType === "qa"
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-600"
                  }`}
                >
                  Đặt câu hỏi
                </button>
              </div>

              {commentType === "review" && (
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingInput(star)}
                      className={`text-xl leading-none ${
                        star <= ratingInput ? "text-amber-400" : "text-gray-300"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder={
                  commentType === "review"
                    ? "Nhập nhận xét của bạn về sản phẩm..."
                    : "Nhập câu hỏi về liều dùng, cách bảo quản..."
                }
                className="flex-1 px-3.5 py-2 text-sm bg-white border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2 rounded-xl transition-colors"
              >
                {user ? "Gửi bình luận" : "Đăng nhập để gửi"}
              </button>
            </div>
          </form>

          {reviews.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">
              Chưa có đánh giá hoặc câu hỏi nào cho sản phẩm này. Hãy là người
              đầu tiên!
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {reviews.map((item) => (
                <div key={item.id} className="py-3.5">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-gray-900">
                        {item.author}
                      </span>
                      {item.type === "review" ? (
                        <span className="text-amber-400 text-xs">
                          {"★".repeat(item.rating || 5)}
                        </span>
                      ) : (
                        <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Hỏi đáp
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400">
                      {item.createdAt}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{item.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SẢN PHẨM LIÊN QUAN */}
      {!loading && !error && product && relatedProducts.length > 0 && (
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900">
                Sản phẩm liên quan
              </h2>
              <p className="text-sm text-gray-500">
                Các sản phẩm cùng nhóm chăm sóc sức khỏe có thể bạn quan tâm
              </p>
            </div>
            <button
              onClick={() => navigate("/products")}
              className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              Xem tất cả →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((item) => {
              const itemId = item.id ?? item._id;
              return (
                <div
                  key={itemId}
                  onClick={() => navigate(`/products/${itemId}`)}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col cursor-pointer group"
                >
                  <div className="h-36 bg-emerald-50 flex items-center justify-center p-3 overflow-hidden">
                    {item.image &&
                    (item.image.startsWith("http") ||
                      item.image.startsWith("/")) ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <span className="text-xs text-emerald-700 font-medium">
                        {item.image || "Chưa có hình ảnh"}
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-grow">
                    {item.category && (
                      <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full w-fit mb-2">
                        {item.category}
                      </span>
                    )}
                    <h3 className="text-sm font-bold text-gray-900 line-clamp-2 mb-2 group-hover:text-emerald-600 transition-colors flex-grow">
                      {item.name}
                    </h3>
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-auto">
                      <span className="text-base font-extrabold text-rose-600">
                        {Number(item.price || 0).toLocaleString("vi-VN")} đ
                      </span>
                      <span className="text-xs font-semibold text-emerald-600 group-hover:translate-x-1 transition-transform">
                        Xem →
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SẢN PHẨM ĐÃ XEM GẦN ĐÂY */}
      {!loading && !error && recentProducts.length > 0 && (
        <div className="mt-12 pt-8 border-t border-gray-200">
          <h2 className="text-xl font-extrabold text-gray-900 mb-4">
            Sản phẩm bạn đã xem gần đây
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {recentProducts.map((item) => (
              <div
                key={`recent-${item.id}`}
                onClick={() => navigate(`/products/${item.id}`)}
                className="bg-white rounded-xl border border-gray-100 p-3 shadow-xs hover:shadow-md transition-all cursor-pointer flex items-center gap-3"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 object-contain bg-emerald-50 rounded-lg p-1 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-xs font-extrabold text-rose-600 mt-0.5">
                    {Number(item.price || 0).toLocaleString("vi-VN")} đ
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
