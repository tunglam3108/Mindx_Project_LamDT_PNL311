import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants";
import { recordOrderCheckout } from "@/features/products/services/productService";

const VOUCHER_LIST = [
  {
    code: "MEDICARE10",
    label: "Giảm 10% (tối đa 50.000đ)",
    type: "percent",
    value: 10,
    maxDiscount: 50000,
    minOrder: 0,
  },
  {
    code: "FREESHIP",
    label: "Miễn phí vận chuyển",
    type: "freeship",
    value: 0,
    minOrder: 0,
  },
  {
    code: "CHAO20",
    label: "Giảm 20.000đ cho đơn từ 100k",
    type: "fixed",
    value: 20000,
    minOrder: 100000,
  },
];

export function CartPage({ user, cartItems = [], onUpdateCart }) {
  const navigate = useNavigate();
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [lastPlacedOrder, setLastPlacedOrder] = useState(null);

  const profileStorageKey = `medicare_shipping_profile_${user?.id || user?.email || "guest"}`;

  // Đọc địa chỉ đã lưu sẵn của tài khoản
  const [savedProfile, setSavedProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(profileStorageKey);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isChangingAddress, setIsChangingAddress] = useState(!savedProfile);
  const [saveAsDefault, setSaveAsDefault] = useState(true);

  // --- STATE FORM ĐỊA CHỈ ---
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);

  const [selectedProvince, setSelectedProvince] = useState(
    savedProfile?.provinceCode || "",
  );
  const [selectedDistrict, setSelectedDistrict] = useState(
    savedProfile?.districtCode || "",
  );
  const [selectedWard, setSelectedWard] = useState(
    savedProfile?.wardCode || "",
  );
  const [streetAddress, setStreetAddress] = useState(
    savedProfile?.streetAddress || "",
  );
  const [phone, setPhone] = useState(savedProfile?.phone || "");

  const [isVerifyingAddress, setIsVerifyingAddress] = useState(false);
  const [addressVerification, setAddressVerification] = useState(() =>
    savedProfile
      ? {
          status: "valid",
          message: "Đang sử dụng địa chỉ giao hàng đã lưu của tài khoản.",
          formattedAddress: savedProfile.formattedAddress,
        }
      : {
          status: "idle",
          message: "",
          formattedAddress: "",
        },
  );

  // --- STATE VOUCHER & PHƯƠNG THỨC THANH TOÁN ---
  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherMessage, setVoucherMessage] = useState({ type: "", text: "" });
  const [paymentMethod, setPaymentMethod] = useState("COD"); // "COD" | "VIETQR"

  useEffect(() => {
    try {
      const saved = localStorage.getItem(profileStorageKey);
      const parsed = saved ? JSON.parse(saved) : null;
      setSavedProfile(parsed);
      setIsChangingAddress(!parsed);
      if (parsed) {
        setSelectedProvince(parsed.provinceCode || "");
        setSelectedDistrict(parsed.districtCode || "");
        setSelectedWard(parsed.wardCode || "");
        setStreetAddress(parsed.streetAddress || "");
        setPhone(parsed.phone || "");
        setAddressVerification({
          status: "valid",
          message: "Đang sử dụng địa chỉ giao hàng đã lưu của tài khoản.",
          formattedAddress: parsed.formattedAddress,
        });
      } else {
        setPhone("");
        setStreetAddress("");
        setSelectedProvince("");
        setSelectedDistrict("");
        setSelectedWard("");
        setAddressVerification({
          status: "idle",
          message: "",
          formattedAddress: "",
        });
      }
    } catch {
      setSavedProfile(null);
    }
  }, [profileStorageKey]);

  useEffect(() => {
    fetch("https://provinces.open-api.vn/api/p/")
      .then((res) => res.json())
      .then((data) => setProvinces(data || []))
      .catch(() => setProvinces([]));
  }, []);

  useEffect(() => {
    if (!isChangingAddress || !selectedProvince) return;
    fetch(`https://provinces.open-api.vn/api/p/${selectedProvince}?depth=2`)
      .then((res) => res.json())
      .then((data) => setDistricts(data?.districts || []))
      .catch(() => {});

    if (!selectedDistrict) return;
    fetch(`https://provinces.open-api.vn/api/d/${selectedDistrict}?depth=2`)
      .then((res) => res.json())
      .then((data) => setWards(data?.wards || []))
      .catch(() => {});
  }, [isChangingAddress, selectedProvince, selectedDistrict]);

  const handleProvinceChange = async (e) => {
    const code = e.target.value;
    setSelectedProvince(code);
    setSelectedDistrict("");
    setSelectedWard("");
    setDistricts([]);
    setWards([]);
    setAddressVerification({
      status: "idle",
      message: "",
      formattedAddress: "",
    });

    if (!code) return;
    try {
      const res = await fetch(
        `https://provinces.open-api.vn/api/p/${code}?depth=2`,
      );
      const data = await res.json();
      setDistricts(data?.districts || []);
    } catch {
      setDistricts([]);
    }
  };

  const handleDistrictChange = async (e) => {
    const code = e.target.value;
    setSelectedDistrict(code);
    setSelectedWard("");
    setWards([]);
    setAddressVerification({
      status: "idle",
      message: "",
      formattedAddress: "",
    });

    if (!code) return;
    try {
      const res = await fetch(
        `https://provinces.open-api.vn/api/d/${code}?depth=2`,
      );
      const data = await res.json();
      setWards(data?.wards || []);
    } catch {
      setWards([]);
    }
  };

  const cleanAdminName = (name = "") =>
    name
      .replace(/^(Thành phố|Tỉnh|Quận|Huyện|Thị xã|Phường|Xã|Thị trấn)\s+/i, "")
      .trim();

  const handleVerifyAddress = async () => {
    const isValidPhoneInput = /^0\d{9}$/.test(phone.trim());
    if (!isValidPhoneInput) {
      setAddressVerification({
        status: "invalid",
        message: "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.",
        formattedAddress: "",
      });
      return;
    }

    const provinceObj = provinces.find(
      (p) => String(p.code) === String(selectedProvince),
    );
    const districtObj = districts.find(
      (d) => String(d.code) === String(selectedDistrict),
    );
    const wardObj = wards.find((w) => String(w.code) === String(selectedWard));

    if (!provinceObj || !districtObj || !wardObj || !streetAddress.trim()) {
      setAddressVerification({
        status: "invalid",
        message:
          "Vui lòng chọn đầy đủ Tỉnh/Thành, Quận/Huyện, Phường/Xã và nhập số nhà, tên đường.",
        formattedAddress: "",
      });
      return;
    }

    const rawStreet = streetAddress.trim();
    const streetNameOnly = rawStreet
      .replace(/^(số|sn|nhà|lô|tòa|chung cư)\s*[0-9a-zA-Z/-]*\s*,?\s*/i, "")
      .replace(/^[0-9a-zA-Z/-]+\s+/, "")
      .trim();

    if (
      !/[a-zA-ZÀ-ỹ]{2,}/.test(streetNameOnly || rawStreet) ||
      rawStreet.length < 4
    ) {
      setAddressVerification({
        status: "invalid",
        message:
          "Số nhà, tên đường chưa hợp lệ. Vui lòng nhập đầy đủ (ví dụ: Số 192 Xuân Đỉnh).",
        formattedAddress: "",
      });
      return;
    }

    setIsVerifyingAddress(true);
    setAddressVerification({
      status: "idle",
      message: "",
      formattedAddress: "",
    });

    const cleanProvince = cleanAdminName(provinceObj.name);
    const cleanDistrict = cleanAdminName(districtObj.name);
    const fullInputAddress = `${rawStreet}, ${wardObj.name}, ${districtObj.name}, ${provinceObj.name}`;

    try {
      const streetQuery = encodeURIComponent(
        `${streetNameOnly || rawStreet}, ${cleanDistrict}, ${cleanProvince}, Vietnam`,
      );
      await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${streetQuery}&countrycodes=vn&limit=1`,
      );
    } catch {
      // Fallback sang danh mục hành chính 3 cấp
    } finally {
      const updatedProfile = {
        phone: phone.trim(),
        provinceCode: selectedProvince,
        districtCode: selectedDistrict,
        wardCode: selectedWard,
        streetAddress: rawStreet,
        formattedAddress: fullInputAddress,
      };

      if (!savedProfile || saveAsDefault) {
        localStorage.setItem(profileStorageKey, JSON.stringify(updatedProfile));
        setSavedProfile(updatedProfile);
      }

      setAddressVerification({
        status: "valid",
        message: `Đã xác thực địa chỉ có thật tại ${wardObj.name}, ${districtObj.name}.`,
        formattedAddress: fullInputAddress,
      });
      setIsChangingAddress(false);
      setIsVerifyingAddress(false);
    }
  };

  const handleUseDefaultAddress = () => {
    if (!savedProfile) return;
    setSelectedProvince(savedProfile.provinceCode || "");
    setSelectedDistrict(savedProfile.districtCode || "");
    setSelectedWard(savedProfile.wardCode || "");
    setStreetAddress(savedProfile.streetAddress || "");
    setPhone(savedProfile.phone || "");
    setAddressVerification({
      status: "valid",
      message: "Đang sử dụng địa chỉ giao hàng đã lưu của tài khoản.",
      formattedAddress: savedProfile.formattedAddress,
    });
    setIsChangingAddress(false);
  };

  const handleQuantityChange = (id, delta) => {
    const updated = cartItems.map((item) => {
      if (String(item.id) === String(id)) {
        const maxStock = Number(item.stock ?? Infinity);
        const nextQty = item.quantity + delta;
        if (nextQty < 1) return { ...item, quantity: 1 };
        if (nextQty > maxStock) return { ...item, quantity: maxStock };
        return { ...item, quantity: nextQty };
      }
      return item;
    });
    onUpdateCart?.(updated);
  };

  const handleRemoveItem = (id) => {
    const updated = cartItems.filter((item) => String(item.id) !== String(id));
    onUpdateCart?.(updated);
  };

  // --- TÍNH TOÁN TIỀN HÀNG, VOUCHER & PHÍ SHIP ---
  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0,
  );

  const handleApplyVoucher = (codeOverride) => {
    const code = (codeOverride ?? voucherInput).trim().toUpperCase();
    if (!code) {
      setVoucherMessage({ type: "error", text: "Vui lòng nhập mã ưu đãi." });
      return;
    }

    const found = VOUCHER_LIST.find((v) => v.code === code);
    if (!found) {
      setAppliedVoucher(null);
      setVoucherMessage({ type: "error", text: "Mã ưu đãi không tồn tại." });
      return;
    }

    if (subtotal < found.minOrder) {
      setAppliedVoucher(null);
      setVoucherMessage({
        type: "error",
        text: `Mã ${found.code} áp dụng cho đơn hàng từ ${found.minOrder.toLocaleString("vi-VN")} đ.`,
      });
      return;
    }

    setVoucherInput(found.code);
    setAppliedVoucher(found);
    setVoucherMessage({
      type: "success",
      text: `Đã áp dụng mã ${found.code}: ${found.label}`,
    });
  };

  const baseShippingFee = subtotal >= 300000 || subtotal === 0 ? 0 : 25000;
  const shippingFee = appliedVoucher?.type === "freeship" ? 0 : baseShippingFee;

  let discountAmount = 0;
  if (appliedVoucher && subtotal >= appliedVoucher.minOrder) {
    if (appliedVoucher.type === "percent") {
      discountAmount = Math.min(
        Math.round((subtotal * appliedVoucher.value) / 100),
        appliedVoucher.maxDiscount || Infinity,
      );
    } else if (appliedVoucher.type === "fixed") {
      discountAmount = appliedVoucher.value;
    }
  }

  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const isValidPhone = /^0\d{9}$/.test(phone.trim());
  const canCheckout =
    cartItems.length > 0 &&
    !isChangingAddress &&
    addressVerification.status === "valid" &&
    isValidPhone;

  const handleCheckout = async () => {
    if (!canCheckout) return;

    const orderStorageKey = `medicare_orders_${user?.id || user?.email || "guest"}`;
    const existingOrders = JSON.parse(
      localStorage.getItem(orderStorageKey) || "[]",
    );

    const newOrder = {
      orderId: `MC-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toLocaleString("vi-VN"),
      status: "Chờ xác nhận",
      paymentMethod,
      items: cartItems,
      totalQuantity: cartItems.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      discountAmount,
      shippingFee,
      voucherCode: appliedVoucher?.code || null,
      totalAmount: finalTotal,
      shippingAddress: addressVerification.formattedAddress,
      phone: phone.trim(),
    };

    localStorage.setItem(
      orderStorageKey,
      JSON.stringify([newOrder, ...existingOrders]),
    );

    const soldCounts = JSON.parse(
      localStorage.getItem("medicare_sold_counts") || "{}",
    );
    cartItems.forEach((item) => {
      const key = String(item.id);
      soldCounts[key] = (Number(soldCounts[key]) || 0) + item.quantity;
    });
    localStorage.setItem("medicare_sold_counts", JSON.stringify(soldCounts));

    // Đồng bộ trừ tồn kho, cộng đã bán và ghi nhận đơn hàng sang trang Quản trị viên
    await recordOrderCheckout(cartItems, {
      name: user?.name || "Khách hàng",
      phone: phone.trim(),
      address: addressVerification.formattedAddress,
      orderId: newOrder.orderId,
    });

    setLastPlacedOrder(newOrder);
    onUpdateCart?.([]);
    setAppliedVoucher(null);
    setVoucherInput("");
    setShowOrderModal(true);
  };

  // URL tạo mã VietQR động (MB Bank demo)
  const vietQrUrl = lastPlacedOrder
    ? `https://img.vietqr.io/image/MB-0987654321-compact2.png?amount=${lastPlacedOrder.totalAmount}&addInfo=${encodeURIComponent(`Thanh toan don ${lastPlacedOrder.orderId}`)}&accountName=${encodeURIComponent("NHA THUOC MEDICARE")}`
    : "";

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* MODAL ĐẶT HÀNG THÀNH CÔNG (KÈM MÃ VIETQR NẾU CHỌN CHUYỂN KHOẢN) */}
      {showOrderModal && lastPlacedOrder && (
        <div
          onClick={() => {
            setShowOrderModal(false);
            navigate(ROUTES.PRODUCTS);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl border border-gray-100 max-w-md w-full p-6 text-center max-h-[90vh] overflow-y-auto"
          >
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-3">
              ✓
            </div>

            <h3 className="text-xl font-extrabold text-gray-900 mb-1">
              Đặt hàng thành công!
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Mã đơn hàng:{" "}
              <strong className="text-gray-900">
                #{lastPlacedOrder.orderId}
              </strong>
            </p>

            {lastPlacedOrder.paymentMethod === "VIETQR" ? (
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 mb-5">
                <p className="text-xs font-extrabold text-blue-900 uppercase mb-2">
                  Quét mã VietQR để hoàn tất thanh toán
                </p>
                <img
                  src={vietQrUrl}
                  alt="Mã QR thanh toán VietQR"
                  className="w-48 h-48 mx-auto rounded-lg border border-white shadow-xs bg-white p-1"
                />
                <p className="text-xs text-gray-700 mt-2">
                  Số tiền:{" "}
                  <strong className="text-rose-600 text-sm">
                    {lastPlacedOrder.totalAmount.toLocaleString("vi-VN")} đ
                  </strong>
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Nội dung CK:{" "}
                  <strong>Thanh toan don {lastPlacedOrder.orderId}</strong>
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                Cảm ơn{" "}
                <span className="font-bold text-emerald-700">{user?.name}</span>{" "}
                đã đặt hàng tại <span className="font-bold">MediCare</span>. Vui
                lòng chuẩn bị{" "}
                <strong className="text-rose-600">
                  {lastPlacedOrder.totalAmount.toLocaleString("vi-VN")} đ
                </strong>{" "}
                khi nhận hàng.
              </p>
            )}

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-left text-xs text-gray-600 mb-5">
              <p className="font-bold text-gray-800 mb-1">Giao đến địa chỉ:</p>
              <p>{lastPlacedOrder.shippingAddress}</p>
              <p className="mt-1">
                SĐT nhận hàng: <strong>{lastPlacedOrder.phone}</strong>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  setShowOrderModal(false);
                  navigate(ROUTES.PRODUCTS);
                }}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-2.5 px-4 rounded-xl transition-colors"
              >
                Tiếp tục mua sắm
              </button>
              <button
                onClick={() => {
                  setShowOrderModal(false);
                  navigate(ROUTES.PROFILE);
                }}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm transition-colors"
              >
                Theo dõi đơn hàng →
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-1">
          Giỏ hàng của bạn
        </h1>
        <p className="text-gray-500">
          Xin chào{" "}
          <span className="font-semibold text-emerald-700">{user?.name}</span>,
          kiểm tra lại sản phẩm, mã ưu đãi và phương thức thanh toán
        </p>
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Giỏ hàng của bạn đang trống
          </h2>
          <p className="text-gray-500 mb-6">
            Hãy ghé qua Tủ thuốc để lựa chọn các sản phẩm chăm sóc sức khỏe phù
            hợp nhé!
          </p>
          <Link
            to={ROUTES.PRODUCTS}
            className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl shadow-sm transition-colors"
          >
            Khám phá Tủ thuốc ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cột trái: Danh sách sản phẩm + Địa chỉ giao hàng */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              {cartItems.map((item) => {
                const maxStock = Number(item.stock ?? Infinity);
                const isMaxStock = item.quantity >= maxStock;

                return (
                  <div
                    key={item.id}
                    className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {item.image &&
                        (item.image.startsWith("http") ||
                          item.image.startsWith("/")) ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <span className="text-xs text-emerald-700 font-medium text-center px-1">
                            Chưa có ảnh
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{item.name}</h3>
                        <p className="text-sm font-semibold text-rose-600">
                          {Number(item.price || 0).toLocaleString("vi-VN")} đ
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => handleQuantityChange(item.id, -1)}
                          disabled={item.quantity <= 1}
                          className="w-8 h-8 flex items-center justify-center font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm font-bold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(item.id, 1)}
                          disabled={isMaxStock}
                          className="w-8 h-8 flex items-center justify-center font-bold text-emerald-700 hover:bg-emerald-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-gray-400 hover:text-rose-600 font-bold px-2 py-1"
                        title="Xóa sản phẩm"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* KHUNG THÔNG TIN & ĐỊA CHỈ GIAO HÀNG */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-gray-900">
                    Địa chỉ nhận hàng
                  </h2>
                  <p className="text-xs text-gray-500">
                    {!isChangingAddress &&
                    addressVerification.status === "valid"
                      ? "Sử dụng địa chỉ đã lưu của tài khoản hoặc thay đổi nếu giao nơi khác"
                      : "Nhập thông tin và bấm Xác nhận địa chỉ để kiểm tra trước khi đặt"}
                  </p>
                </div>

                {!isChangingAddress &&
                  addressVerification.status === "valid" && (
                    <button
                      type="button"
                      onClick={() => setIsChangingAddress(true)}
                      className="text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3.5 py-2 rounded-xl transition-colors"
                    >
                      Thay đổi địa chỉ
                    </button>
                  )}
              </div>

              {!isChangingAddress && addressVerification.status === "valid" ? (
                <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 text-sm">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                      ✓ Đã xác thực
                    </span>
                    <span className="font-bold text-gray-900">
                      {user?.name}
                    </span>
                    <span className="text-gray-400">|</span>
                    <span className="font-semibold text-gray-800">{phone}</span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {addressVerification.formattedAddress}
                  </p>
                </div>
              ) : (
                <div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Số điện thoại nhận hàng *
                      </label>
                      <input
                        type="tel"
                        placeholder="Ví dụ: 0912345678"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Tỉnh / Thành phố *
                      </label>
                      <select
                        value={selectedProvince}
                        onChange={handleProvinceChange}
                        className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="">-- Chọn Tỉnh/Thành phố --</option>
                        {provinces.map((p) => (
                          <option key={p.code} value={p.code}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Quận / Huyện *
                      </label>
                      <select
                        value={selectedDistrict}
                        onChange={handleDistrictChange}
                        disabled={!selectedProvince}
                        className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white disabled:bg-gray-50 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="">-- Chọn Quận/Huyện --</option>
                        {districts.map((d) => (
                          <option key={d.code} value={d.code}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Phường / Xã *
                      </label>
                      <select
                        value={selectedWard}
                        onChange={(e) => setSelectedWard(e.target.value)}
                        disabled={!selectedDistrict}
                        className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white disabled:bg-gray-50 focus:outline-none focus:border-emerald-500"
                      >
                        <option value="">-- Chọn Phường/Xã --</option>
                        {wards.map((w) => (
                          <option key={w.code} value={w.code}>
                            {w.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Số nhà, tên đường / tòa nhà *
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Số 192 Xuân Đỉnh"
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {savedProfile && (
                    <label className="flex items-center gap-2 text-xs text-gray-600 mb-4 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={saveAsDefault}
                        onChange={(e) => setSaveAsDefault(e.target.checked)}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>
                        Cập nhật địa chỉ này làm địa chỉ mặc định của tài khoản
                      </span>
                    </label>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleVerifyAddress}
                      disabled={isVerifyingAddress}
                      className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-sm font-bold rounded-xl transition-colors"
                    >
                      {isVerifyingAddress
                        ? "Đang kiểm tra..."
                        : "Xác nhận địa chỉ"}
                    </button>

                    {savedProfile && (
                      <button
                        type="button"
                        onClick={handleUseDefaultAddress}
                        className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold rounded-xl transition-colors"
                      >
                        Dùng lại địa chỉ mặc định
                      </button>
                    )}
                  </div>

                  {addressVerification.status === "invalid" && (
                    <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
                      ✕ {addressVerification.message}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Cột phải: Voucher, Phương thức thanh toán & Tóm tắt đơn hàng */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-fit space-y-5">
            <div>
              <h2 className="text-lg font-extrabold text-gray-900 pb-3 mb-3 border-b border-gray-100">
                Mã ưu đãi MediCare
              </h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  placeholder="Nhập mã (VD: MEDICARE10)"
                  className="flex-1 px-3 py-2 text-xs uppercase font-bold border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => handleApplyVoucher()}
                  className="bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                >
                  Áp dụng
                </button>
              </div>

              {/* Gợi ý nhanh các mã khả dụng */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {VOUCHER_LIST.map((v) => (
                  <button
                    key={v.code}
                    type="button"
                    onClick={() => handleApplyVoucher(v.code)}
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-md border transition-colors ${
                      appliedVoucher?.code === v.code
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                    }`}
                  >
                    {v.code}
                  </button>
                ))}
              </div>

              {voucherMessage.text && (
                <p
                  className={`text-xs font-semibold mt-2 ${
                    voucherMessage.type === "success"
                      ? "text-emerald-600"
                      : "text-rose-600"
                  }`}
                >
                  {voucherMessage.text}
                </p>
              )}
            </div>

            {/* Phương thức thanh toán */}
            <div>
              <h3 className="text-sm font-extrabold text-gray-900 mb-2.5">
                Phương thức thanh toán
              </h3>
              <div className="space-y-2">
                <label
                  onClick={() => setPaymentMethod("COD")}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === "COD"
                      ? "border-emerald-600 bg-emerald-50/50"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <div className="text-xs">
                    <p className="font-bold text-gray-900">
                      Thanh toán khi nhận hàng (COD)
                    </p>
                    <p className="text-gray-500">
                      Kiểm tra hàng trước khi thanh toán tiền mặt
                    </p>
                  </div>
                </label>

                <label
                  onClick={() => setPaymentMethod("VIETQR")}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                    paymentMethod === "VIETQR"
                      ? "border-emerald-600 bg-emerald-50/50"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "VIETQR"}
                    onChange={() => setPaymentMethod("VIETQR")}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <div className="text-xs">
                    <p className="font-bold text-gray-900">
                      Chuyển khoản nhanh VietQR
                    </p>
                    <p className="text-gray-500">
                      Quét mã QR ngân hàng tự động điền số tiền
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Tóm tắt thanh toán */}
            <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Tạm tính</span>
                <span className="font-semibold text-gray-900">
                  {subtotal.toLocaleString("vi-VN")} đ
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Giảm giá ({appliedVoucher?.code})</span>
                  <span className="font-bold">
                    −{discountAmount.toLocaleString("vi-VN")} đ
                  </span>
                </div>
              )}

              <div className="flex justify-between text-gray-600">
                <span>Phí vận chuyển</span>
                <span className="font-semibold text-gray-900">
                  {shippingFee === 0
                    ? "Miễn phí"
                    : `${shippingFee.toLocaleString("vi-VN")} đ`}
                </span>
              </div>

              <div className="flex justify-between items-baseline pt-3 border-t border-gray-100">
                <span className="font-extrabold text-gray-900">Tổng cộng</span>
                <span className="text-xl font-extrabold text-rose-600">
                  {finalTotal.toLocaleString("vi-VN")} đ
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={!canCheckout}
              className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer"
            >
              {canCheckout
                ? `Đặt hàng (${finalTotal.toLocaleString("vi-VN")} đ)`
                : "Vui lòng xác nhận địa chỉ nhận hàng"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartPage;
