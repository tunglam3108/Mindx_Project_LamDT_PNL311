import { ROUTES } from "@/constants";
import { getCurrentUser } from "@/features/auth";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { HealthProfileTools } from "@/components/HealthProfileTools";

export function ProfilePage({ user, onLogout }) {
  const navigate = useNavigate();
  const currentUser = user || getCurrentUser();

  const navLinkStyle = ({ isActive }) =>
    `flex items-center px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
      isActive
        ? "bg-emerald-600 text-white shadow-md"
        : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-700"
    }`;

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    }
    navigate(ROUTES.LOGIN);
  };

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-gray-200 pb-5">
        <h1 className="text-3xl font-extrabold text-gray-900">
          Hồ sơ bệnh án & Cá nhân
        </h1>
        <p className="text-gray-500 mt-2">
          Quản lý thông tin sức khỏe và lịch sử hoạt động của bạn tại MediCare
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <nav className="w-full md:w-72 shrink-0 flex flex-col gap-2">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 mb-4 flex items-center gap-4">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-700 font-bold rounded-full flex items-center justify-center text-2xl shadow-inner uppercase">
              {currentUser?.name ? currentUser.name.charAt(0) : "M"}
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Xin chào,</p>
              <p className="font-bold text-gray-800 text-lg">
                {currentUser?.name || "Thành viên"}
              </p>
            </div>
          </div>

          <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-1">
            <NavLink to={ROUTES.PROFILE_INFO} className={navLinkStyle}>
              Thông tin cá nhân
            </NavLink>

            <NavLink to={ROUTES.PROFILE_POSTS} className={navLinkStyle}>
              Lịch sử mua hàng
            </NavLink>

            <hr className="my-2 border-gray-100" />

            <button
              onClick={handleLogoutClick}
              className="flex items-center px-4 py-3 rounded-xl font-medium text-rose-600 hover:bg-rose-50 transition-all duration-200 text-left w-full cursor-pointer"
            >
              Đăng xuất
            </button>
          </div>
        </nav>

        <div className="flex-1 space-y-6">
          {/* Tiện ích sức khỏe: Hồ sơ dị ứng, Lịch uống thuốc & Tính BMI */}
          <HealthProfileTools user={currentUser} />

          {/* Nội dung tab con: InformationPage hoặc MyPostsPage */}
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 min-h-[400px]">
            <Outlet context={{ user: currentUser }} />
          </div>
        </div>
      </div>
    </div>
  );
}
