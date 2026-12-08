import { useState } from "react";
import { useNavigate } from "react-router-dom";

const COMMON_ALLERGENS = [
  "Paracetamol",
  "Caffeine",
  "Keo ong",
  "Iodine",
  "Dầu cá",
];

export function HealthProfileTools({ user }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("allergy"); // "allergy" | "reminder" | "bmi"

  // 1. HỒ SƠ DỊ ỨNG CÁ NHÂN (Đồng bộ trực tiếp với cảnh báo ở ProductDetailPage)
  const allergyKey = `medicare_allergies_${user?.id || user?.email || "guest"}`;
  const [allergies, setAllergies] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(allergyKey) || "[]");
    } catch {
      return [];
    }
  });
  const [allergyInput, setAllergyInput] = useState("");

  const updateAllergies = (list) => {
    setAllergies(list);
    localStorage.setItem(allergyKey, JSON.stringify(list));
  };

  const handleAddAllergy = (val) => {
    const clean = (val ?? allergyInput).trim();
    if (!clean) return;
    if (!allergies.some((a) => a.toLowerCase() === clean.toLowerCase())) {
      updateAllergies([...allergies, clean]);
    }
    if (!val) setAllergyInput("");
  };

  // 2. HỘP NHẮC LỊCH UỐNG THUỐC
  const reminderKey = `medicare_reminders_${user?.id || user?.email || "guest"}`;
  const [reminders, setReminders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(reminderKey) || "[]");
    } catch {
      return [];
    }
  });
  const [medName, setMedName] = useState("");
  const [medDose, setMedDose] = useState("1 viên sau ăn");
  const [medTime, setMedTime] = useState("08:00");

  const saveReminders = (list) => {
    setReminders(list);
    localStorage.setItem(reminderKey, JSON.stringify(list));
  };

  const handleAddReminder = (e) => {
    e.preventDefault();
    if (!medName.trim()) return;
    const newItem = {
      id: Date.now(),
      name: medName.trim(),
      dose: medDose.trim() || "Theo chỉ dẫn",
      time: medTime,
      takenToday: false,
    };
    saveReminders([newItem, ...reminders]);
    setMedName("");
  };

  // 3. CÔNG CỤ TÍNH BMI & GỢI Ý DINH DƯỠNG
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [bmiResult, setBmiResult] = useState(null);

  const handleCalculateBmi = (e) => {
    e.preventDefault();
    const h = Number(heightCm) / 100;
    const w = Number(weightKg);
    if (!h || !w || h <= 0 || w <= 0) return;

    const bmi = Number((w / (h * h)).toFixed(1));
    let status = "";
    let advice = "";
    let suggestedId = 29;
    let suggestedName = "Vitamin tổng hợp Centrum Advance";

    if (bmi < 18.5) {
      status = "Thiếu cân";
      advice =
        "Bạn nên tăng cường dinh dưỡng đầy đủ đạm, kết hợp Vitamin tổng hợp để nâng cao thể trạng và hấp thu tốt hơn.";
      suggestedId = 29;
      suggestedName = "Viên uống Vitamin tổng hợp Centrum Advance";
    } else if (bmi < 23) {
      status = "Cân đối (Bình thường)";
      advice =
        "Chỉ số cơ thể rất lý tưởng! Bạn có thể bổ sung Vitamin C hoặc Omega 3 để duy trì sức đề kháng và tim mạch.";
      suggestedId = 11;
      suggestedName = "Viên uống Dầu cá Blackmores Omega Daily";
    } else if (bmi < 25) {
      status = "Thừa cân nhẹ";
      advice =
        "Nên tăng cường vận động 30 phút/ngày, hạn chế tinh bột đường và bổ sung Omega 3 hỗ trợ chuyển hóa mỡ máu.";
      suggestedId = 11;
      suggestedName = "Viên uống Dầu cá Blackmores Omega Daily";
    } else {
      status = "Béo phì";
      advice =
        "Bạn nên theo dõi huyết áp định kỳ tại nhà và xây dựng chế độ ăn giảm calo khoa học.";
      suggestedId = 6;
      suggestedName = "Máy đo huyết áp bắp tay Omron HEM-8712";
    }

    setBmiResult({ bmi, status, advice, suggestedId, suggestedName });
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-gray-100">
        <div>
          <h2 className="text-lg font-extrabold text-gray-900">
            Hồ sơ Y tế & Tiện ích Sức khỏe
          </h2>
          <p className="text-xs text-gray-500">
            Cá nhân hóa cảnh báo dị ứng, lịch uống thuốc và theo dõi chỉ số cơ
            thể
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-gray-100 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab("allergy")}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === "allergy"
                ? "bg-white text-rose-600 shadow-2xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Hồ sơ dị ứng ({allergies.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("reminder")}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === "reminder"
                ? "bg-white text-emerald-700 shadow-2xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Lịch uống thuốc ({reminders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("bmi")}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === "bmi"
                ? "bg-white text-blue-700 shadow-2xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Tính chỉ số BMI
          </button>
        </div>
      </div>

      {/* TAB 1: HỒ SƠ DỊ ỨNG */}
      {activeTab === "allergy" && (
        <div>
          <p className="text-xs text-gray-600 mb-3">
            Nhập tên thuốc hoặc hoạt chất bạn từng bị dị ứng. Hệ thống sẽ{" "}
            <strong className="text-rose-600">tự động cảnh báo đỏ</strong> khi
            bạn xem chi tiết sản phẩm có chứa thành phần này.
          </p>

          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={allergyInput}
              onChange={(e) => setAllergyInput(e.target.value)}
              placeholder="Ví dụ: Paracetamol, Caffeine..."
              className="flex-1 px-3.5 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-rose-500"
            />
            <button
              type="button"
              onClick={() => handleAddAllergy()}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
            >
              + Thêm dị ứng
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mb-4">
            <span className="text-[11px] text-gray-400">Gợi ý nhanh:</span>
            {COMMON_ALLERGENS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleAddAllergy(item)}
                className="text-[11px] font-semibold bg-gray-100 hover:bg-rose-50 hover:text-rose-600 text-gray-700 px-2.5 py-0.5 rounded-full transition-colors"
              >
                + {item}
              </button>
            ))}
          </div>

          {allergies.length === 0 ? (
            <p className="text-xs text-gray-400 italic">
              Chưa ghi nhận tiền sử dị ứng thuốc nào.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {allergies.map((alg) => (
                <span
                  key={alg}
                  className="inline-flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold px-3 py-1.5 rounded-full"
                >
                  <span>{alg}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateAllergies(allergies.filter((a) => a !== alg))
                    }
                    className="hover:text-rose-950 font-normal underline ml-1"
                  >
                    Xóa
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HỘP NHẮC LỊCH UỐNG THUỐC */}
      {activeTab === "reminder" && (
        <div>
          <form
            onSubmit={handleAddReminder}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 mb-4"
          >
            <input
              type="text"
              value={medName}
              onChange={(e) => setMedName(e.target.value)}
              placeholder="Tên thuốc (VD: Vitamin C)"
              className="sm:col-span-2 px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
            />
            <input
              type="text"
              value={medDose}
              onChange={(e) => setMedDose(e.target.value)}
              placeholder="Liều dùng (VD: 1 viên sau ăn)"
              className="px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
            />
            <div className="flex gap-2">
              <input
                type="time"
                value={medTime}
                onChange={(e) => setMedTime(e.target.value)}
                className="px-2.5 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 rounded-xl"
              >
                Lưu
              </button>
            </div>
          </form>

          {reminders.length === 0 ? (
            <p className="text-xs text-gray-400 italic">
              Chưa có lịch nhắc uống thuốc nào. Hãy thêm thuốc bạn đang sử dụng
              hàng ngày!
            </p>
          ) : (
            <div className="space-y-2">
              {reminders.map((r) => (
                <div
                  key={r.id}
                  className={`flex items-center justify-between p-3 rounded-xl border text-xs ${
                    r.takenToday
                      ? "bg-emerald-50/50 border-emerald-200 text-gray-500"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={r.takenToday}
                      onChange={() =>
                        saveReminders(
                          reminders.map((item) =>
                            item.id === r.id
                              ? { ...item, takenToday: !item.takenToday }
                              : item,
                          ),
                        )
                      }
                      className="rounded text-emerald-600"
                    />
                    <div>
                      <p
                        className={`font-bold ${
                          r.takenToday
                            ? "line-through text-gray-400"
                            : "text-gray-900"
                        }`}
                      >
                        {r.name} —{" "}
                        <span className="text-emerald-700">{r.time}</span>
                      </p>
                      <p className="text-gray-500">{r.dose}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      saveReminders(
                        reminders.filter((item) => item.id !== r.id),
                      )
                    }
                    className="text-gray-400 hover:text-rose-600 font-bold px-2"
                  >
                    Xóa
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: TÍNH CHỈ SỐ BMI */}
      {activeTab === "bmi" && (
        <div>
          <form
            onSubmit={handleCalculateBmi}
            className="flex flex-wrap items-end gap-3 mb-4"
          >
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">
                Chiều cao (cm)
              </label>
              <input
                type="number"
                placeholder="VD: 170"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-32 px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1">
                Cân nặng (kg)
              </label>
              <input
                type="number"
                placeholder="VD: 62"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-32 px-3 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
            >
              Tính chỉ số BMI
            </button>
          </form>

          {bmiResult && (
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold text-blue-900">
                  BMI: {bmiResult.bmi}
                </span>
                <span className="bg-blue-600 text-white font-bold px-2.5 py-0.5 rounded-full">
                  {bmiResult.status}
                </span>
              </div>
              <p className="text-gray-700 leading-relaxed">
                {bmiResult.advice}
              </p>
              <button
                type="button"
                onClick={() => navigate(`/products/${bmiResult.suggestedId}`)}
                className="inline-block font-bold text-emerald-700 hover:underline pt-1"
              >
                Tham khảo sản phẩm gợi ý: {bmiResult.suggestedName}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
