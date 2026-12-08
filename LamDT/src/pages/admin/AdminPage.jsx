import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  DEFAULT_MEDICINE_IMAGE,
  getAllAdminOrders,
  getAllProducts,
  saveAddedProductLocal,
  saveDeletedProductLocal,
  saveEditedProductLocal,
  updateOrderStatusAdmin,
} from "../../features/products/services/productService";

const CATEGORIES = [
  "Thuốc không kê đơn",
  "Thuốc hô hấp",
  "Chăm sóc mắt",
  "Thiết bị y tế",
  "Sơ cứu & Vật tư y tế",
  "Thực phẩm chức năng",
  "Vệ sinh",
];

const ORDER_STATUSES = ["Chờ xác nhận", "Đang giao", "Hoàn thành", "Đã hủy"];

const EMPTY_FORM = {
  name: "",
  category: "Thuốc không kê đơn",
  type: "Viên nén",
  price: "",
  stock: 50,
  image: "",
  desc: "",
  usage: "",
};

function getCurrentUser() {
  try {
    const raw =
      localStorage.getItem("medicare_user") ||
      localStorage.getItem("user") ||
      localStorage.getItem("currentUser");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AdminPage({ user: propUser }) {
  const activeUser = propUser || getCurrentUser();
  const isAdmin =
    !activeUser ||
    activeUser?.role === "admin" ||
    String(activeUser?.email || "")
      .toLowerCase()
      .includes("admin") ||
    String(activeUser?.username || "").toLowerCase() === "admin";

  const [activeTab, setActiveTab] = useState("products"); // "products" | "orders"
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [orderFilter, setOrderFilter] = useState("ALL");

  // Modal Thêm / Sửa sản phẩm
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  // Modal xác nhận xóa sản phẩm
  const [deleteTarget, setDeleteTarget] = useState(null);

  const reloadAllData = async () => {
    const [list, adminOrders] = await Promise.all([
      getAllProducts(),
      Promise.resolve(getAllAdminOrders()),
    ]);
    setProducts(list);
    setOrders(adminOrders);
  };

  useEffect(() => {
    let active = true;
    Promise.all([getAllProducts(), Promise.resolve(getAllAdminOrders())])
      .then(([list, adminOrders]) => {
        if (active) {
          setProducts(list);
          setOrders(adminOrders);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const orderStats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "Đã hủy");
    const revenue = validOrders.reduce(
      (sum, o) => sum + (Number(o.total ?? o.totalAmount) || 0),
      0,
    );
    return { count: validOrders.length, revenue };
  }, [orders]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => Number(p.stock) < 10),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        String(p.name || "")
          .toLowerCase()
          .includes(q) ||
        String(p.category || "")
          .toLowerCase()
          .includes(q),
    );
  }, [products, searchTerm]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === "ALL") return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto my-16 px-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center text-2xl font-extrabold mx-auto mb-3">
            !
          </div>
          <h2 className="text-xl font-extrabold text-gray-900">
            Không có quyền truy cập
          </h2>
          <p className="text-sm text-gray-500 mt-2 mb-6">
            Khu vực này chỉ dành cho tài khoản Quản trị viên Nhà thuốc MediCare.
          </p>
          <Link
            to="/"
            className="inline-block px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
          >
            Quay về Trang chủ
          </Link>
        </div>
      </div>
    );
  }

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData(EMPTY_FORM);
    setIsFormModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || "",
      category: product.category || "Thuốc không kê đơn",
      type: product.type || "Sản phẩm y tế",
      price: product.price ?? "",
      stock: product.stock ?? 50,
      image:
        product.image && product.image !== DEFAULT_MEDICINE_IMAGE
          ? product.image
          : "",
      desc: product.desc || "",
      usage: product.usage || "",
    });
    setIsFormModalOpen(true);
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    const numericPrice = Number(formData.price) || 0;
    const numericStock = Math.max(0, Number(formData.stock) || 0);

    if (!trimmedName || numericPrice <= 0) return;

    if (editingProduct) {
      const pid = editingProduct.id ?? editingProduct._id;
      const updatedFields = {
        name: trimmedName,
        category: formData.category,
        type: formData.type.trim() || "Sản phẩm y tế",
        price: numericPrice,
        stock: numericStock,
        image: formData.image.trim() || DEFAULT_MEDICINE_IMAGE,
        desc: formData.desc.trim(),
        usage: formData.usage.trim(),
      };
      saveEditedProductLocal(pid, updatedFields);
      setProducts((prev) =>
        prev.map((item) =>
          String(item.id ?? item._id) === String(pid)
            ? { ...item, ...updatedFields }
            : item,
        ),
      );
    } else {
      const newProduct = {
        id: `local-${Date.now()}`,
        name: trimmedName,
        category: formData.category,
        type: formData.type.trim() || "Sản phẩm y tế",
        price: numericPrice,
        stock: numericStock,
        sold: 0,
        image: formData.image.trim() || DEFAULT_MEDICINE_IMAGE,
        desc: formData.desc.trim(),
        usage: formData.usage.trim(),
      };
      saveAddedProductLocal(newProduct);
      setProducts((prev) => [newProduct, ...prev]);
    }

    setIsFormModalOpen(false);
    setEditingProduct(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id ?? deleteTarget._id;

    saveDeletedProductLocal(targetId);
    setProducts((prev) =>
      prev.filter((item) => String(item.id ?? item._id) !== String(targetId)),
    );
    setDeleteTarget(null);
  };

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    const updated = await updateOrderStatusAdmin(orderId, nextStatus);
    setOrders(updated);
    if (nextStatus === "Đã hủy") {
      await reloadAllData();
    }
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "Hoàn thành":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Đang giao":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Đã hủy":
        return "bg-red-50 text-red-600 border-red-200";
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Quản trị Nhà thuốc MediCare
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Quản lý danh mục dược phẩm, xử lý đơn hàng và kiểm soát tồn kho
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition cursor-pointer"
        >
          + Thêm sản phẩm mới
        </button>
      </div>

      {/* 4 thẻ thống kê */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Tổng danh mục
          </p>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">
            {products.length} sản phẩm
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Tổng đơn hàng hợp lệ
          </p>
          <p className="text-2xl font-extrabold text-blue-600 mt-1">
            {orderStats.count} đơn
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Doanh thu ghi nhận
          </p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            {orderStats.revenue.toLocaleString("vi-VN")} đ
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Sắp hết hàng (dưới 10)
          </p>
          <p className="text-2xl font-extrabold text-red-600 mt-1">
            {lowStockProducts.length} sản phẩm
          </p>
        </div>
      </div>

      {/* Cảnh báo nhập hàng */}
      {lowStockProducts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900">
          <p className="font-bold">
            Cảnh báo nhập hàng ({lowStockProducts.length} sản phẩm tồn kho dưới
            10):
          </p>
          <p className="mt-1 text-amber-800">
            {lowStockProducts
              .map((item) => `${item.name} (còn ${item.stock})`)
              .join(" • ")}
          </p>
        </div>
      )}

      {/* Thanh chuyển Tab: Sản phẩm / Đơn hàng */}
      <div className="flex items-center gap-2 border-b border-gray-200">
        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`px-4 py-2.5 text-sm font-extrabold border-b-2 transition cursor-pointer ${
            activeTab === "products"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          Danh mục sản phẩm ({products.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`px-4 py-2.5 text-sm font-extrabold border-b-2 transition cursor-pointer flex items-center gap-2 ${
            activeTab === "orders"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          <span>Quản lý đơn hàng</span>
          <span className="px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-700 font-bold">
            {orders.length}
          </span>
        </button>
      </div>

      {/* TAB 1: DANH SÁCH SẢN PHẨM */}
      {activeTab === "products" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="text-lg font-extrabold text-gray-900">
              Danh sách sản phẩm ({filteredProducts.length})
            </h2>

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm nhanh theo tên hoặc danh mục..."
              className="w-full sm:w-72 px-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-emerald-500"
            />
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500 text-sm">
              Đang tải dữ liệu sản phẩm...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-[11px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50/60">
                    <th className="py-3.5 px-5">Sản phẩm</th>
                    <th className="py-3.5 px-4">Danh mục</th>
                    <th className="py-3.5 px-4">Giá bán</th>
                    <th className="py-3.5 px-4">Tồn kho</th>
                    <th className="py-3.5 px-4">Đã bán</th>
                    <th className="py-3.5 px-5 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredProducts.map((item) => {
                    const pid = item.id ?? item._id;
                    const isLowStock = Number(item.stock) < 10;

                    return (
                      <tr key={pid} className="hover:bg-gray-50/70 transition">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3.5">
                            <img
                              src={item.image || DEFAULT_MEDICINE_IMAGE}
                              alt={item.name}
                              onError={(e) => {
                                e.currentTarget.src = DEFAULT_MEDICINE_IMAGE;
                              }}
                              className="w-11 h-11 rounded-xl object-contain border border-gray-100 bg-white p-1 shrink-0"
                            />
                            <span className="font-bold text-gray-900">
                              {item.name}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-gray-600">
                          {item.category}
                        </td>

                        <td className="py-3.5 px-4 font-bold text-red-600">
                          {Number(item.price || 0).toLocaleString("vi-VN")} đ
                        </td>

                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              isLowStock
                                ? "bg-red-50 text-red-600"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {item.stock}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-gray-600">
                          {item.sold ?? 0}
                        </td>

                        <td className="py-3.5 px-5 text-right space-x-3">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="text-blue-600 hover:text-blue-800 font-bold text-xs cursor-pointer"
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="text-red-600 hover:text-red-800 font-bold text-xs cursor-pointer"
                          >
                            Xóa
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: QUẢN LÝ ĐƠN HÀNG */}
      {activeTab === "orders" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-gray-900">
              Danh sách đơn hàng ({filteredOrders.length})
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {["ALL", ...ORDER_STATUSES].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    orderFilter === st
                      ? "bg-emerald-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {st === "ALL" ? "Tất cả" : st}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-12 text-center text-gray-500 text-sm">
              Chưa có đơn hàng nào trong mục này.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-[11px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50/60">
                    <th className="py-3.5 px-5">Mã đơn / Thời gian</th>
                    <th className="py-3.5 px-4">Khách hàng</th>
                    <th className="py-3.5 px-4">Sản phẩm đặt mua</th>
                    <th className="py-3.5 px-4">Tổng tiền</th>
                    <th className="py-3.5 px-5 text-right">Trạng thái xử lý</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {filteredOrders.map((order) => {
                    const oid = order.orderId || order.id;
                    const amount =
                      Number(order.total ?? order.totalAmount) || 0;

                    return (
                      <tr key={oid} className="hover:bg-gray-50/70 align-top">
                        <td className="py-4 px-5">
                          <p className="font-extrabold text-gray-900">#{oid}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {order.createdAt}
                          </p>
                        </td>

                        <td className="py-4 px-4">
                          <p className="font-bold text-gray-900">
                            {order.customer?.name || "Khách hàng"}
                          </p>
                          <p className="text-xs text-gray-600">
                            {order.customer?.phone || order.phone || ""}
                          </p>
                          <p className="text-xs text-gray-400 max-w-xs mt-0.5">
                            {order.customer?.address ||
                              order.shippingAddress ||
                              ""}
                          </p>
                        </td>

                        <td className="py-4 px-4">
                          <ul className="space-y-1 text-xs text-gray-700">
                            {(order.items || []).map((it, idx) => (
                              <li key={idx}>
                                •{" "}
                                <span className="font-semibold">{it.name}</span>{" "}
                                <span className="text-gray-500">
                                  x{it.quantity ?? it.qty ?? 1}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </td>

                        <td className="py-4 px-4 font-extrabold text-red-600">
                          {amount.toLocaleString("vi-VN")} đ
                        </td>

                        <td className="py-4 px-5 text-right">
                          <select
                            value={order.status || "Chờ xác nhận"}
                            disabled={order.status === "Đã hủy"}
                            onChange={(e) =>
                              handleOrderStatusChange(oid, e.target.value)
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border focus:outline-none cursor-pointer disabled:cursor-not-allowed ${getStatusBadgeStyle(
                              order.status,
                            )}`}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option
                                key={st}
                                value={st}
                                className="bg-white text-gray-900"
                              >
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal Thêm / Sửa sản phẩm */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => setIsFormModalOpen(false)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-gray-100 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-gray-900">
                {editingProduct ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
              </h3>
              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold leading-none cursor-pointer"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSaveProduct}
              className="mt-4 space-y-4 text-sm"
            >
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Tên sản phẩm *
                </label>
                <input
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Ví dụ: Panadol Extra giảm đau hạ sốt"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Danh mục
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500 bg-white"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Quy cách / Dạng dùng
                  </label>
                  <input
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                    placeholder="Viên nén, Chai 500ml..."
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Giá bán (VNĐ) *
                  </label>
                  <input
                    type="number"
                    min="1000"
                    step="500"
                    required
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    placeholder="35000"
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Số lượng tồn kho
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: e.target.value })
                    }
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Đường dẫn hình ảnh
                </label>
                <input
                  value={formData.image}
                  onChange={(e) =>
                    setFormData({ ...formData, image: e.target.value })
                  }
                  placeholder="/images/products/ten-file.jpg hoặc https://..."
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Mô tả sản phẩm
                </label>
                <textarea
                  rows={2}
                  value={formData.desc}
                  onChange={(e) =>
                    setFormData({ ...formData, desc: e.target.value })
                  }
                  placeholder="Công dụng chính, thành phần..."
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Hướng dẫn sử dụng
                </label>
                <textarea
                  rows={2}
                  value={formData.usage}
                  onChange={(e) =>
                    setFormData({ ...formData, usage: e.target.value })
                  }
                  placeholder="Liều dùng khuyến nghị..."
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition cursor-pointer"
                >
                  {editingProduct ? "Lưu thay đổi" : "Thêm sản phẩm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Xác nhận xóa sản phẩm */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-gray-100 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-extrabold text-gray-900">
                  Xác nhận xóa sản phẩm
                </h3>
                <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">
                  Bạn có chắc chắn muốn xóa{" "}
                  <span className="font-bold text-gray-900">
                    "{deleteTarget.name}"
                  </span>{" "}
                  khỏi danh mục không? Sản phẩm sẽ bị ẩn khỏi cả trang Quản trị
                  và Tủ thuốc.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-xs transition cursor-pointer"
              >
                Xóa sản phẩm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPage;
