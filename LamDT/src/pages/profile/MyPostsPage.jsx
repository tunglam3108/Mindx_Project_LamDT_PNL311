import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants";
import { updateOrderStatusAdmin } from "@/features/products/services/productService";

const ORDER_STEPS = [
  "Chờ xác nhận",
  "Đang đóng gói",
  "Đang giao hàng",
  "Đã giao thành công",
];

function isOrderCompleted(status) {
  return status === "Hoàn thành" || status === "Đã giao thành công";
}

function getOrderStepIndex(status) {
  if (isOrderCompleted(status)) {
    return ORDER_STEPS.length - 1;
  }
  return ORDER_STEPS.indexOf(status);
}

export function MyPostsPage({ user, onAddToCart }) {
  const navigate = useNavigate();
  const orderStorageKey = `medicare_orders_${user?.id || user?.email || "guest"}`;

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(orderStorageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const saveOrders = (updated) => {
    setOrders(updated);
    localStorage.setItem(orderStorageKey, JSON.stringify(updated));
  };

  // Mô phỏng cập nhật trạng thái đơn hàng (tiện lợi khi demo bảo vệ đồ án)
  const handleAdvanceStatus = async (orderId) => {
    let nextStatusToSync = null;

    const updated = orders.map((order) => {
      if (order.orderId !== orderId) return order;
      const currentIdx = getOrderStepIndex(order.status || "Chờ xác nhận");
      if (currentIdx === -1 || currentIdx >= ORDER_STEPS.length - 1)
        return order;
      nextStatusToSync = ORDER_STEPS[currentIdx + 1];
      return { ...order, status: nextStatusToSync };
    });

    saveOrders(updated);
    if (nextStatusToSync) {
      await updateOrderStatusAdmin(orderId, nextStatusToSync);
    }
  };

  // Hủy đơn hàng & hoàn trả lại số lượng vào tồn kho
  const handleCancelOrder = async (orderId) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder) return;

    const soldCounts = JSON.parse(
      localStorage.getItem("medicare_sold_counts") || "{}",
    );
    targetOrder.items.forEach((item) => {
      const key = String(item.id);
      soldCounts[key] = Math.max(
        0,
        (Number(soldCounts[key]) || 0) - item.quantity,
      );
    });
    localStorage.setItem("medicare_sold_counts", JSON.stringify(soldCounts));

    const updated = orders.map((o) =>
      o.orderId === orderId ? { ...o, status: "Đã hủy" } : o,
    );
    saveOrders(updated);
    await updateOrderStatusAdmin(orderId, "Đã hủy");
  };

  // Mua lại toàn bộ sản phẩm trong đơn cũ
  const handleReorder = (order) => {
    if (onAddToCart) {
      order.items.forEach((item) => {
        onAddToCart(item, item.quantity);
      });
    } else {
      const cartKey = `medicare_cart_${user?.id || user?.email || "guest"}`;
      const currentCart = JSON.parse(localStorage.getItem(cartKey) || "[]");
      order.items.forEach((item) => {
        const idx = currentCart.findIndex(
          (c) => String(c.id) === String(item.id),
        );
        if (idx > -1) currentCart[idx].quantity += item.quantity;
        else currentCart.push({ ...item });
      });
      localStorage.setItem(cartKey, JSON.stringify(currentCart));
    }
    navigate(ROUTES.CART);
  };

  const activeOrders = orders.filter((o) => o.status !== "Đã hủy");
  const totalPurchasedProducts = activeOrders.reduce(
    (sum, order) => sum + Number(order.totalQuantity || 0),
    0,
  );
  const totalSpent = activeOrders.reduce(
    (sum, order) => sum + Number(order.totalAmount || 0),
    0,
  );

  return (
    <div>
      {/* Tiêu đề & Thống kê nhanh */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-gray-100">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900">
            Lịch sử & Theo dõi đơn hàng
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Quản lý tiến trình giao hàng, hủy đơn hoặc đặt mua lại chỉ với 1 lần
            nhấn
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl text-right">
            <p className="text-[11px] uppercase font-bold text-emerald-700">
              Sản phẩm đã mua
            </p>
            <p className="text-lg font-extrabold text-emerald-800">
              {totalPurchasedProducts} sản phẩm
            </p>
          </div>

          {activeOrders.length > 0 && (
            <div className="bg-rose-50 border border-rose-200 px-4 py-2 rounded-xl text-right">
              <p className="text-[11px] uppercase font-bold text-rose-700">
                Tổng chi tiêu
              </p>
              <p className="text-lg font-extrabold text-rose-600">
                {totalSpent.toLocaleString("vi-VN")} đ
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Danh sách đơn hàng */}
      {orders.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-1">
            Bạn chưa có đơn hàng nào
          </h3>
          <p className="text-sm text-gray-500 mb-5">
            Hãy đặt mua sản phẩm trong Tủ thuốc để lưu lại lịch sử tại đây nhé!
          </p>
          <Link
            to={ROUTES.PRODUCTS}
            className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-sm transition-colors"
          >
            Đi tới Tủ thuốc
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const currentStatus = order.status || "Chờ xác nhận";
            const isCancelled = currentStatus === "Đã hủy";
            const isCompleted = isOrderCompleted(currentStatus);
            const currentStepIdx = getOrderStepIndex(currentStatus);

            return (
              <div
                key={order.orderId}
                className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-xs"
              >
                {/* Header đơn hàng */}
                <div className="bg-gray-50 px-5 py-3.5 border-b border-gray-200 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-extrabold text-gray-900">
                        Mã đơn: #{order.orderId}
                      </span>
                      <span className="text-gray-300">|</span>
                      <span className="text-gray-500 text-xs">
                        {order.createdAt}
                      </span>
                      {order.paymentMethod && (
                        <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold px-2 py-0.5 rounded-md">
                          {order.paymentMethod === "VIETQR"
                            ? "Chuyển khoản QR"
                            : "COD"}
                        </span>
                      )}
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full ${
                        isCancelled
                          ? "bg-rose-100 text-rose-700"
                          : isCompleted
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {currentStatus}
                    </span>
                  </div>

                  {/* THANH TIẾN TRÌNH GIAO HÀNG */}
                  {!isCancelled && (
                    <div className="mt-3 pt-3 border-t border-gray-200/70">
                      <div className="grid grid-cols-4 gap-1 text-[11px]">
                        {ORDER_STEPS.map((step, idx) => {
                          const done = idx <= currentStepIdx;
                          return (
                            <div
                              key={step}
                              className="flex flex-col items-center text-center"
                            >
                              <div
                                className={`w-full h-1.5 rounded-full mb-1 ${
                                  done ? "bg-emerald-500" : "bg-gray-200"
                                }`}
                              />
                              <span
                                className={
                                  done
                                    ? "font-bold text-emerald-700"
                                    : "text-gray-400"
                                }
                              >
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(order.shippingAddress || order.phone) && (
                    <div className="mt-2.5 pt-2 border-t border-gray-200/70 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                      {order.shippingAddress && (
                        <span>
                          <strong className="text-gray-800">
                            Địa chỉ giao:
                          </strong>{" "}
                          {order.shippingAddress}
                        </span>
                      )}
                      {order.phone && (
                        <span>
                          <strong className="text-gray-800">SĐT:</strong>{" "}
                          {order.phone}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Danh sách sản phẩm trong đơn */}
                <div className="divide-y divide-gray-100 px-5">
                  {order.items.map((item) => (
                    <div
                      key={`${order.orderId}-${item.id}`}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-emerald-50 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {item.image &&
                          (item.image.startsWith("http") ||
                            item.image.startsWith("/")) ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <span className="text-[10px] text-emerald-700 font-medium text-center px-1">
                              Chưa có ảnh
                            </span>
                          )}
                        </div>
                        <div>
                          <Link
                            to={`/products/${item.id}`}
                            className="font-bold text-gray-900 hover:text-emerald-600 transition-colors text-sm"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Đơn giá:{" "}
                            {Number(item.price || 0).toLocaleString("vi-VN")} đ
                            ×{" "}
                            <strong className="text-gray-800">
                              {item.quantity}
                            </strong>
                          </p>
                        </div>
                      </div>

                      <span className="font-bold text-gray-900 text-sm">
                        {(
                          Number(item.price || 0) * item.quantity
                        ).toLocaleString("vi-VN")}{" "}
                        đ
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer tổng tiền & Các nút thao tác đơn hàng */}
                <div className="bg-emerald-50/50 px-5 py-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                    >
                      ↻ Mua lại đơn này
                    </button>

                    {currentStatus === "Chờ xác nhận" && (
                      <button
                        type="button"
                        onClick={() => handleCancelOrder(order.orderId)}
                        className="bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
                      >
                        Hủy đơn hàng
                      </button>
                    )}

                    {!isCancelled && !isCompleted && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(order.orderId)}
                        className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold px-3 py-2 rounded-xl transition-colors cursor-pointer"
                      >
                        Cập nhật trạng thái giao →
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Thành tiền:</span>
                    <span className="text-base font-extrabold text-rose-600">
                      {Number(order.totalAmount || 0).toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
