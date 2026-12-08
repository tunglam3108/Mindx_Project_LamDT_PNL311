const API_URL =
  "https://mindx-mockup-server.vercel.app/api/resources/Project?apiKey=6af9c99cffd194d74061a008";

const ADDED_PRODUCTS_KEY = "medicare_admin_added_products";
const EDITED_PRODUCTS_KEY = "medicare_admin_edited_products";
const DELETED_IDS_KEY = "medicare_admin_deleted_ids";
const ORDERS_KEY = "medicare_orders";

export const DEFAULT_MEDICINE_IMAGE =
  "data:image/svg+xml;base64," +
  btoa(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
      <rect width="240" height="240" rx="28" fill="#ecfdf5"/>
      <rect x="65" y="92" width="110" height="56" rx="28" transform="rotate(-35 120 120)" fill="#10b981"/>
      <path d="M92 148 L148 92" stroke="#ffffff" stroke-width="4"/>
      <text x="120" y="205" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#047857" text-anchor="middle">MEDICARE</text>
    </svg>`,
  );

// Đủ 35 sản phẩm khớp chính xác với tên và đường dẫn ảnh trong API của bạn
const KEYWORD_PRODUCT_IMAGES = [
  {
    keyword: "khẩu trang y tế 4 lớp tanaphar",
    url: "/images/products/khau-trang-y-te-4-loc-khuan.jpg",
  },
  {
    keyword: "nước muối sinh lý natri clorid 0.9% vĩnh phúc",
    url: "/images/products/nuoc-muoi-sinh-ly-vinh-phuc.jpg",
  },
  {
    keyword: "viên sủi plusssz max multivitamin",
    url: "/images/products/vien-sui-plusssz-vitamin-c.jpg",
  },
  {
    keyword: "băng cá nhân urgo durable",
    url: "/images/products/bang-ca-nhan-urgo-durable.jpg",
  },
  {
    keyword: "bổ phế nam hà chỉ khái lộ",
    url: "/images/products/bo-phe-nam-ha-chi-khai-lo.jpg",
  },
  {
    keyword: "máy đo huyết áp bắp tay omron hem-8712",
    url: "/images/products/may-do-huyet-ap-omron-hem-8712.jpg",
  },
  {
    keyword: "nhiệt kế hồng ngoại đo trán microlife",
    url: "/images/products/nhiet-ke-hong-ngoai-microlife.jpg",
  },
  {
    keyword: "panadol extra",
    url: "/images/products/panadol-extra-do.jpg",
  },
  {
    keyword: "viên ngậm ho bảo thanh",
    url: "/images/products/vien-ngam-ho-bao-thanh.jpg",
  },
  {
    keyword: "povidone-iodine 10% opc",
    url: "/images/products/povidone-iodine-10-opc.jpg",
  },
  {
    keyword: "dầu cá blackmores omega daily",
    url: "/images/products/dau-ca-blackmores-omega.jpg",
  },
  {
    keyword: "v.rohto vitamin",
    url: "/images/products/thuoc-nho-mat-vrohto-vitamin.jpg",
  },
  {
    keyword: "beurer po30",
    url: "/images/products/may-do-spo2-beurer-po30.jpg",
  },
  {
    keyword: "gel rửa tay khô lifebuoy",
    url: "/images/products/gel-rua-tay-lifebuoy-500ml.jpg",
  },
  {
    keyword: "dhc zinc",
    url: "/images/products/vien-uong-kem-dhc-zinc.jpg",
  },
  {
    keyword: "gạc y tế vô trùng bảo thạch",
    url: "/images/products/gac-y-te-vo-trung-bao-thach.jpg",
  },
  {
    keyword: "xịt họng keo ong xanh tracybee",
    url: "/images/products/xit-hong-keo-ong-tracybee.jpg",
  },
  {
    keyword: "efferalgan 500mg",
    url: "/images/products/efferalgan-500mg-vien-sui.jpg",
  },
  {
    keyword: "systane ultra",
    url: "/images/products/nuoc-mat-nhan-tao-systane-ultra.jpg",
  },
  {
    keyword: "máy xông khí dung omron ne-c28",
    url: "/images/products/may-xong-khi-dung-omron-nec28.jpg",
  },
  {
    keyword: "cồn y tế 70 độ opc",
    url: "/images/products/con-y-te-70-do-opc-500ml.jpg",
  },
  {
    keyword: "ostelin calcium & vitamin d3",
    url: "/images/products/ostelin-calcium-vitamin-d3.jpg",
  },
  {
    keyword: "túi sơ cứu y tế gia đình 1life",
    url: "/images/products/tui-so-cuu-y-te-1life.jpg",
  },
  {
    keyword: "siro ho thảo dược prospan",
    url: "/images/products/siro-ho-prospan-100ml.jpg",
  },
  {
    keyword: "hapacol 650",
    url: "/images/products/hapacol-650-dhg.jpg",
  },
  {
    keyword: "eyemiru wash",
    url: "/images/products/dung-dich-rua-mat-eyemiru-wash.jpg",
  },
  {
    keyword: "accu-chek instant",
    url: "/images/products/may-do-duong-huyet-accu-chek-instant.jpg",
  },
  {
    keyword: "listerine cool mint",
    url: "/images/products/nuoc-suc-mieng-listerine-cool-mint.jpg",
  },
  {
    keyword: "centrum advance",
    url: "/images/products/centrum-advance-100-vien.jpg",
  },
  {
    keyword: "koolfever",
    url: "/images/products/mieng-dan-ha-sot-koolfever.jpg",
  },
  {
    keyword: "acemuc 200mg",
    url: "/images/products/thuoc-long-dom-acemuc-200mg.jpg",
  },
  {
    keyword: "salonpas hisamitsu",
    url: "/images/products/cao-dan-giam-dau-salonpas.jpg",
  },
  {
    keyword: "efticol 0.9%",
    url: "/images/products/nho-mat-efticol-dhg.jpg",
  },
  {
    keyword: "găng tay y tế nitrile vglove",
    url: "/images/products/gang-tay-y-te-nitrile-vglove.jpg",
  },
  {
    keyword: "viên uống bổ mắt wit",
    url: "/images/products/vien-uong-bo-mat-wit.jpg",
  },
];

function resolveProductImage(name, rawImg) {
  const img = String(rawImg || "").trim();

  // 1. Giữ nguyên nếu API đã có đường dẫn /images/products/..., link http/https hoặc base64
  if (
    img.startsWith("http") ||
    img.startsWith("data:image/") ||
    img.startsWith("/images/")
  ) {
    return img;
  }

  // 2. Tra cứu theo từ khóa trong danh sách 35 sản phẩm
  const lowerName = String(name || "").toLowerCase();
  const matched = KEYWORD_PRODUCT_IMAGES.find((entry) =>
    lowerName.includes(entry.keyword),
  );
  if (matched) {
    return matched.url;
  }

  return DEFAULT_MEDICINE_IMAGE;
}

function normalizeImage(item) {
  return {
    ...item,
    image: resolveProductImage(item.name, item.image),
  };
}

function normalizeApiItem(item, index) {
  if (!item || typeof item !== "object") return null;

  const name =
    item.name ||
    item.title ||
    item.productName ||
    item.ten ||
    item.tenSanPham ||
    item.label;

  if (!name || typeof name !== "string") return null;

  const rawPrice =
    item.price ?? item.gia ?? item.giaBan ?? item.cost ?? item.amount ?? 0;
  const parsedPrice = Number(String(rawPrice).replace(/[^\d.-]/g, "")) || 0;

  if (parsedPrice <= 0) return null;

  const rawStock =
    item.stock ?? item.soLuong ?? item.tonKho ?? item.quantity ?? 50;
  const parsedStock = Number(rawStock);

  const rawImg =
    item.image ||
    item.img ||
    item.hinhAnh ||
    item.thumbnail ||
    item.avatar ||
    "";

  return {
    ...item,
    id: item.id ?? item._id ?? `api-${index + 1}`,
    name: name.trim(),
    price: parsedPrice,
    stock: Number.isFinite(parsedStock) ? parsedStock : 50,
    sold: Number(item.sold ?? item.daBan ?? 0) || 0,
    category:
      item.category || item.danhMuc || item.loai || "Thuốc không kê đơn",
    type: item.type || item.phanLoai || item.dangDung || "Sản phẩm y tế",
    image: resolveProductImage(name, rawImg),
    desc: item.desc || item.description || item.moTa || "",
    usage: item.usage || item.huongDan || item.cachDung || "",
  };
}

function extractProductList(json) {
  if (!json) return [];

  let candidates = [];
  if (Array.isArray(json)) {
    candidates = json;
  } else if (Array.isArray(json.data?.data)) {
    candidates = json.data.data;
  } else if (Array.isArray(json.data)) {
    candidates = json.data;
  } else if (json.data && typeof json.data === "object") {
    const nested = Object.values(json.data).find(Array.isArray);
    if (nested) candidates = nested;
  }

  if (candidates.length > 0 && !normalizeApiItem(candidates[0], 0)) {
    const unwrapped = [];
    candidates.forEach((wrapper) => {
      if (wrapper && typeof wrapper === "object") {
        Object.values(wrapper).forEach((val) => {
          if (Array.isArray(val)) {
            unwrapped.push(...val);
          }
        });
      }
    });
    if (unwrapped.length > 0) candidates = unwrapped;
  }

  return candidates
    .map((item, idx) => normalizeApiItem(item, idx))
    .filter(Boolean);
}

function getLocalOverrides() {
  try {
    const added = JSON.parse(localStorage.getItem(ADDED_PRODUCTS_KEY) || "[]");
    const edited = JSON.parse(
      localStorage.getItem(EDITED_PRODUCTS_KEY) || "{}",
    );
    const deleted = JSON.parse(localStorage.getItem(DELETED_IDS_KEY) || "[]");
    return {
      added: Array.isArray(added) ? added : [],
      edited: edited && typeof edited === "object" ? edited : {},
      deleted: Array.isArray(deleted) ? deleted.map(String) : [],
    };
  } catch {
    return { added: [], edited: {}, deleted: [] };
  }
}

export async function getAllProducts() {
  let apiList = [];

  try {
    const response = await fetch(API_URL);
    if (response.ok) {
      const json = await response.json();
      apiList = extractProductList(json);
    }
  } catch {
    // Bỏ qua nếu lỗi mạng
  }

  const { added, edited, deleted } = getLocalOverrides();

  const mergedApiList = apiList
    .filter((item) => !deleted.includes(String(item.id ?? item._id)))
    .map((item) => {
      const pid = String(item.id ?? item._id);
      const merged = edited[pid] ? { ...item, ...edited[pid] } : item;
      return normalizeImage(merged);
    });

  const apiIds = new Set(mergedApiList.map((i) => String(i.id ?? i._id)));
  const uniqueLocalAdded = added
    .filter(
      (item) =>
        !deleted.includes(String(item.id ?? item._id)) &&
        !apiIds.has(String(item.id ?? item._id)),
    )
    .map(normalizeImage);

  return [...uniqueLocalAdded, ...mergedApiList];
}

export async function getProductById(id) {
  const allProducts = await getAllProducts();
  const found = allProducts.find(
    (item) => String(item.id ?? item._id) === String(id),
  );
  if (found) return found;

  throw new Error("Không tìm thấy sản phẩm");
}

export function saveAddedProductLocal(newProduct) {
  const { added } = getLocalOverrides();
  localStorage.setItem(
    ADDED_PRODUCTS_KEY,
    JSON.stringify([normalizeImage(newProduct), ...added]),
  );
}

export function saveEditedProductLocal(id, updatedFields) {
  const { added, edited } = getLocalOverrides();
  const strId = String(id);

  if (added.some((item) => String(item.id ?? item._id) === strId)) {
    const updatedAdded = added.map((item) =>
      String(item.id ?? item._id) === strId
        ? normalizeImage({ ...item, ...updatedFields })
        : item,
    );
    localStorage.setItem(ADDED_PRODUCTS_KEY, JSON.stringify(updatedAdded));
  } else {
    edited[strId] = { ...(edited[strId] || {}), ...updatedFields };
    localStorage.setItem(EDITED_PRODUCTS_KEY, JSON.stringify(edited));
  }
}

export function saveDeletedProductLocal(id) {
  const { added, deleted } = getLocalOverrides();
  const strId = String(id);

  localStorage.setItem(
    ADDED_PRODUCTS_KEY,
    JSON.stringify(
      added.filter((item) => String(item.id ?? item._id) !== strId),
    ),
  );
  if (!deleted.includes(strId)) {
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify([...deleted, strId]));
  }
}

export async function recordOrderCheckout(cartItems, customerInfo = {}) {
  const allProducts = await getAllProducts();
  let totalAmount = 0;

  cartItems.forEach((cartItem) => {
    const pid = String(cartItem.id ?? cartItem._id);
    const current = allProducts.find((p) => String(p.id ?? p._id) === pid);
    const boughtQty = Number(cartItem.quantity ?? cartItem.qty) || 1;
    const unitPrice = Number(cartItem.price ?? current?.price) || 0;

    totalAmount += unitPrice * boughtQty;

    if (current) {
      const currentStock = Number(current.stock) || 0;
      const newStock = Math.max(0, currentStock - boughtQty);
      const newSold = (Number(current.sold) || 0) + boughtQty;

      saveEditedProductLocal(pid, {
        stock: newStock,
        sold: newSold,
      });
    }
  });

  try {
    const existingOrders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    const orderCode =
      customerInfo.orderId || `MC-${Date.now().toString().slice(-6)}`;
    const newOrder = {
      id: orderCode,
      orderId: orderCode,
      items: cartItems,
      total: customerInfo.totalAmount ?? totalAmount,
      status: "Chờ xác nhận",
      customer: customerInfo,
      createdAt: new Date().toLocaleString("vi-VN"),
    };
    localStorage.setItem(
      ORDERS_KEY,
      JSON.stringify([
        newOrder,
        ...(Array.isArray(existingOrders) ? existingOrders : []),
      ]),
    );
  } catch {
    // Bỏ qua nếu lỗi lưu trữ
  }
}

export function getAllAdminOrders() {
  try {
    const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    return Array.isArray(orders) ? orders : [];
  } catch {
    return [];
  }
}

export async function updateOrderStatusAdmin(orderId, nextStatus) {
  const orders = getAllAdminOrders();
  const targetOrder = orders.find(
    (o) => String(o.orderId || o.id) === String(orderId),
  );
  if (!targetOrder) return orders;

  const prevStatus = targetOrder.status;

  if (prevStatus !== "Đã hủy" && nextStatus === "Đã hủy") {
    const allProducts = await getAllProducts();
    (targetOrder.items || []).forEach((item) => {
      const pid = String(item.id ?? item._id);
      const current = allProducts.find((p) => String(p.id ?? p._id) === pid);
      if (!current) return;

      const qty = Number(item.quantity ?? item.qty) || 1;
      saveEditedProductLocal(pid, {
        stock: (Number(current.stock) || 0) + qty,
        sold: Math.max(0, (Number(current.sold) || 0) - qty),
      });
    });
  }

  const updatedOrders = orders.map((o) =>
    String(o.orderId || o.id) === String(orderId)
      ? { ...o, status: nextStatus }
      : o,
  );
  localStorage.setItem(ORDERS_KEY, JSON.stringify(updatedOrders));

  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith("medicare_orders_")) {
      try {
        const userOrders = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(userOrders)) {
          const synced = userOrders.map((uo) =>
            String(uo.orderId || uo.id) === String(orderId)
              ? { ...uo, status: nextStatus }
              : uo,
          );
          localStorage.setItem(key, JSON.stringify(synced));
        }
      } catch {
        // Bỏ qua key không hợp lệ
      }
    }
  });

  return updatedOrders;
}
