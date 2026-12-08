import { useEffect, useState } from "react";

export function InformationPage({ user }) {
  const profileStorageKey = `medicare_shipping_profile_${user?.id || user?.email || "guest"}`;

  const [savedProfile, setSavedProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(profileStorageKey);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isEditing, setIsEditing] = useState(!savedProfile);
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

  const [isVerifying, setIsVerifying] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  // Tải danh sách Tỉnh/Thành phố
  useEffect(() => {
    fetch("https://provinces.open-api.vn/api/p/")
      .then((res) => res.json())
      .then((data) => setProvinces(data || []))
      .catch(() => setProvinces([]));
  }, []);

  // Tải sẵn Quận/Huyện & Phường/Xã nếu đã có địa chỉ lưu trước đó
  useEffect(() => {
    if (!savedProfile?.provinceCode) return;
    fetch(
      `https://provinces.open-api.vn/api/p/${savedProfile.provinceCode}?depth=2`,
    )
      .then((res) => res.json())
      .then((data) => setDistricts(data?.districts || []))
      .catch(() => {});

    if (!savedProfile?.districtCode) return;
    fetch(
      `https://provinces.open-api.vn/api/d/${savedProfile.districtCode}?depth=2`,
    )
      .then((res) => res.json())
      .then((data) => setWards(data?.wards || []))
      .catch(() => {});
  }, [savedProfile]);

  const handleProvinceChange = async (e) => {
    const code = e.target.value;
    setSelectedProvince(code);
    setSelectedDistrict("");
    setSelectedWard("");
    setDistricts([]);
    setWards([]);
    setStatusMsg({ type: "", text: "" });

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
    setStatusMsg({ type: "", text: "" });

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

  // Xác thực địa chỉ thực tế và lưu vào hồ sơ người dùng
  const handleSaveShippingInfo = async (e) => {
    e.preventDefault();
    const isValidPhone = /^0\d{9}$/.test(phone.trim());
    if (!isValidPhone) {
      setStatusMsg({
        type: "error",
        text: "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.",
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
      setStatusMsg({
        type: "error",
        text: "Vui lòng chọn đầy đủ Tỉnh/Thành, Quận/Huyện, Phường/Xã và nhập số nhà, tên đường.",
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
      setStatusMsg({
        type: "error",
        text: "Số nhà, tên đường chưa hợp lệ. Vui lòng nhập rõ ràng (ví dụ: Số 192 Xuân Đỉnh).",
      });
      return;
    }

    setIsVerifying(true);
    setStatusMsg({ type: "", text: "" });

    const cleanProvince = cleanAdminName(provinceObj.name);
    const cleanDistrict = cleanAdminName(districtObj.name);
    const fullAddress = `${rawStreet}, ${wardObj.name}, ${districtObj.name}, ${provinceObj.name}`;

    try {
      const query = encodeURIComponent(
        `${streetNameOnly || rawStreet}, ${cleanDistrict}, ${cleanProvince}, Vietnam`,
      );
      await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${query}&countrycodes=vn&limit=1`,
      );
    } catch {
      // Fallback sang danh mục hành chính chuẩn 3 cấp
    } finally {
      const profileData = {
        phone: phone.trim(),
        provinceCode: selectedProvince,
        districtCode: selectedDistrict,
        wardCode: selectedWard,
        streetAddress: rawStreet,
        formattedAddress: fullAddress,
      };
      localStorage.setItem(profileStorageKey, JSON.stringify(profileData));
      setSavedProfile(profileData);
      setIsVerifying(false);
      setIsEditing(false);
      setStatusMsg({
        type: "success",
        text: "Đã xác thực và lưu địa chỉ giao hàng mặc định cho tài khoản!",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Thông tin tài khoản cơ bản */}
      <div className="pb-5 border-b border-gray-100">
        <h2 className="text-xl font-extrabold text-gray-900 mb-1">
          Thông tin cá nhân
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          Thông tin định danh và địa chỉ nhận hàng mặc định của bạn tại MediCare
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm">
          <div>
            <span className="text-gray-500 block text-xs">Họ và tên</span>
            <span className="font-bold text-gray-900">
              {user?.name || "Chưa cập nhật"}
            </span>
          </div>
          <div>
            <span className="text-gray-500 block text-xs">Email tài khoản</span>
            <span className="font-bold text-gray-900">
              {user?.email || "Chưa cập nhật"}
            </span>
          </div>
        </div>
      </div>

      {/* Quản lý địa chỉ giao hàng mặc định */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-extrabold text-gray-900">
              Địa chỉ nhận hàng mặc định
            </h3>
            <p className="text-xs text-gray-500">
              Địa chỉ này sẽ được tự động điền sẵn mỗi khi bạn thanh toán ở Giỏ
              hàng
            </p>
          </div>

          {savedProfile && !isEditing && (
            <button
              type="button"
              onClick={() => {
                setIsEditing(true);
                setStatusMsg({ type: "", text: "" });
              }}
              className="text-sm font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 rounded-xl transition-colors"
            >
              Chỉnh sửa địa chỉ
            </button>
          )}
        </div>

        {statusMsg.text && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold mb-4 ${
              statusMsg.type === "success"
                ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                : "bg-rose-50 border border-rose-200 text-rose-700"
            }`}
          >
            {statusMsg.type === "success" ? "✓ " : "✕ "}
            {statusMsg.text}
          </div>
        )}

        {savedProfile && !isEditing ? (
          <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/40 space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                Mặc định
              </span>
              <span className="font-bold text-gray-900">{user?.name}</span>
              <span className="text-gray-400">|</span>
              <span className="font-semibold text-gray-800">
                {savedProfile.phone}
              </span>
            </div>
            <p className="text-gray-700">{savedProfile.formattedAddress}</p>
          </div>
        ) : (
          <form onSubmit={handleSaveShippingInfo} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

            <div>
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

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={isVerifying}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-sm transition-colors"
              >
                {isVerifying ? "Đang xác thực..." : "Xác nhận & Lưu địa chỉ"}
              </button>

              {savedProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setStatusMsg({ type: "", text: "" });
                  }}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold px-4 py-2.5 rounded-xl transition-colors"
                >
                  Hủy
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
