import "./App.css";
import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { ROUTES } from "@/constants";
import { MainLayout } from "@/components/layout";
import { PharmacistChatbot } from "@/components/PharmacistChatbot";
import { ProtectedRoute, ROLES, getCurrentUser, logout } from "@/features/auth";
import { HomePage } from "@/pages/home";
import { LoginPage, RegisterPage } from "@/pages/auth";
import { ProfilePage, MyPostsPage, InformationPage } from "@/pages/profile";
import { ProductsPage, ProductDetailPage } from "@/pages/products";
import { CartPage } from "@/pages/cart";
import { AdminPage } from "@/pages/admin";
import { NotFoundPage, ForbiddenPage } from "@/pages/errors";

function App() {
  const [user, setUser] = useState(() => getCurrentUser());

  // Key lưu giỏ hàng riêng cho từng tài khoản
  const storageKey = `medicare_cart_${user?.id || user?.email || "guest"}`;

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Đồng bộ lại giỏ hàng khi đổi tài khoản đăng nhập / đăng xuất
  useEffect(() => {
    if (!user) {
      setCartItems([]);
      return;
    }
    try {
      const saved = localStorage.getItem(storageKey);
      setCartItems(saved ? JSON.parse(saved) : []);
    } catch {
      setCartItems([]);
    }
  }, [user, storageKey]);

  // Hàm lưu state + localStorage
  const saveCart = (newItems) => {
    setCartItems(newItems);
    localStorage.setItem(storageKey, JSON.stringify(newItems));
  };

  // Hàm thêm sản phẩm vào giỏ hàng (có trừ đi số lượng đã mua trước đó)
  const handleAddToCart = (product, quantity) => {
    const soldCounts = JSON.parse(
      localStorage.getItem("medicare_sold_counts") || "{}",
    );
    const alreadySold = Number(soldCounts[String(product.id)]) || 0;
    const actualStock = Math.max(0, Number(product.stock ?? 0) - alreadySold);

    if (actualStock <= 0) return;

    const existingIndex = cartItems.findIndex(
      (item) => String(item.id) === String(product.id),
    );

    let updatedCart;
    if (existingIndex > -1) {
      updatedCart = [...cartItems];
      const nextQty = updatedCart[existingIndex].quantity + quantity;
      updatedCart[existingIndex].quantity =
        nextQty > actualStock ? actualStock : nextQty;
      updatedCart[existingIndex].stock = actualStock;
    } else {
      const safeQty = quantity > actualStock ? actualStock : quantity;
      updatedCart = [
        ...cartItems,
        { ...product, stock: actualStock, quantity: safeQty },
      ];
    }
    saveCart(updatedCart);
  };

  // Tính tổng số lượng sản phẩm trong giỏ để hiện lên Header
  const totalCartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  return (
    <>
      <Routes>
        <Route
          element={
            <MainLayout
              user={user}
              onLogout={handleLogout}
              cartCount={totalCartCount}
            />
          }
        >
          <Route path={ROUTES.HOME} element={<HomePage user={user} />} />
          <Route
            path={ROUTES.LOGIN}
            element={<LoginPage onLogin={setUser} />}
          />
          <Route
            path={ROUTES.REGISTER}
            element={<RegisterPage onLogin={setUser} />}
          />

          <Route
            path={ROUTES.PROFILE}
            element={
              <ProtectedRoute user={user}>
                <ProfilePage user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <MyPostsPage user={user} onAddToCart={handleAddToCart} />
              }
            />
            <Route
              path={ROUTES.PROFILE_POSTS}
              element={
                <MyPostsPage user={user} onAddToCart={handleAddToCart} />
              }
            />
            <Route
              path={ROUTES.PROFILE_INFO}
              element={<InformationPage user={user} />}
            />
          </Route>

          <Route
            path={ROUTES.CART}
            element={
              <ProtectedRoute user={user}>
                <CartPage
                  user={user}
                  cartItems={cartItems}
                  onUpdateCart={saveCart}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path={ROUTES.ADMIN}
            element={
              <ProtectedRoute user={user} allowedRoles={[ROLES.ADMIN]}>
                <AdminPage />
              </ProtectedRoute>
            }
          />

          <Route
            path={ROUTES.PRODUCTS}
            element={<ProductsPage user={user} />}
          />
          <Route
            path={ROUTES.PRODUCT_DETAIL}
            element={
              <ProductDetailPage
                user={user}
                cartItems={cartItems}
                onAddToCart={handleAddToCart}
              />
            }
          />

          <Route path={ROUTES.FORBIDDEN} element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>

      {/* Trợ lý Dược sĩ ảo nổi ở góc phải màn hình */}
      <PharmacistChatbot />
    </>
  );
}

export default App;
