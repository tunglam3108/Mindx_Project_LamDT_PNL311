import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllProducts } from "../features/products/services/productService";

const QUICK_QUESTIONS = [
  "Đau đầu, sốt nhẹ uống gì?",
  "Ho có đờm, đau rát họng",
  "Mỏi mắt do dùng máy tính",
  "Tăng cường sức đề kháng",
];

// Từ khóa nhận diện câu chào hỏi xã giao
const GREETING_WORDS = [
  "xin chao",
  "xin chào",
  "chao",
  "chào",
  "hello",
  "hi",
  "alo",
  "helo",
  "chao shop",
  "chào shop",
  "chao duoc si",
  "chào dược sĩ",
];

// Bộ từ khóa y tế (gồm cả có dấu và không dấu để nhận diện 100%)
const MEDICAL_DOMAIN_KEYWORDS = [
  "thuốc",
  "thuoc",
  "bệnh",
  "benh",
  "triệu chứng",
  "trieu chung",
  "đau",
  "dau",
  "sốt",
  "sot",
  "ho",
  "đờm",
  "dom",
  "họng",
  "hong",
  "mắt",
  "mat",
  "mũi",
  "mui",
  "vết thương",
  "vet thuong",
  "sơ cứu",
  "so cuu",
  "sát khuẩn",
  "sat khuan",
  "sát trùng",
  "sat trung",
  "vitamin",
  "đề kháng",
  "de khang",
  "sức khỏe",
  "suc khoe",
  "huyết áp",
  "huyet ap",
  "đường huyết",
  "duong huyet",
  "nhiệt kế",
  "nhiet ke",
  "khẩu trang",
  "khau trang",
  "găng tay",
  "gang tay",
  "băng",
  "bang",
  "gạc",
  "gac",
  "cồn",
  "con",
  "nước muối",
  "nuoc muoi",
  "siro",
  "viên",
  "vien",
  "uống",
  "uong",
  "liều",
  "lieu",
  "dùng",
  "dung",
  "dị ứng",
  "di ung",
  "cảm",
  "cam",
  "cúm",
  "cum",
  "nhức",
  "nhuc",
  "mỏi",
  "moi",
  "khô",
  "kho",
  "bỏng",
  "bong",
  "xương",
  "xuong",
  "canxi",
  "omega",
  "dầu cá",
  "dau ca",
  "kẽm",
  "kem",
  "spo2",
  "oxy",
  "xông",
  "xong",
  "khí dung",
  "khi dung",
  "cao dán",
  "cao dan",
  "xịt",
  "xit",
  "ngậm",
  "ngam",
  "sủi",
  "sui",
  "y tế",
  "y te",
  "dược",
  "duoc",
];

const SYMPTOM_RULES = [
  {
    keywords: [
      "sốt",
      "sot",
      "đau đầu",
      "dau dau",
      "nhức đầu",
      "nhuc dau",
      "hạ sốt",
      "ha sot",
      "cảm cúm",
      "cam cum",
      "đau răng",
      "dau rang",
    ],
    reply:
      "Với triệu chứng sốt hoặc đau đầu nhẹ, bạn có thể tham khảo nhóm thuốc giảm đau - hạ sốt chứa Paracetamol (uống cách nhau 4–6 giờ, không quá 4g/ngày):",
    productKeywords: ["panadol", "efferalgan", "hapacol"],
  },
  {
    keywords: [
      "ho",
      "đờm",
      "dom",
      "rát họng",
      "rat hong",
      "đau họng",
      "dau hong",
      "phế quản",
      "phe quan",
      "viêm họng",
      "viem hong",
    ],
    reply:
      "Để làm dịu đau rát họng và hỗ trợ long đờm, bạn có thể kết hợp xịt họng/viên ngậm thảo dược và siro hoặc thuốc long đờm:",
    productKeywords: ["bo phe", "bao thanh", "prospan", "acemuc", "tracybee"],
  },
  {
    keywords: [
      "mắt",
      "mat",
      "khô mắt",
      "kho mat",
      "mỏi mắt",
      "moi mat",
      "máy tính",
      "may tinh",
      "cận thị",
      "can thi",
    ],
    reply:
      "Nếu thường xuyên làm việc với màn hình gây khô và mỏi mắt, bạn nên dùng nước mắt nhân tạo hoặc viên uống bổ mắt:",
    productKeywords: ["rohto", "systane", "eyemiru", "wit", "efticol"],
  },
  {
    keywords: [
      "vết thương",
      "vet thuong",
      "đứt tay",
      "dut tay",
      "sát trùng",
      "sat trung",
      "sơ cứu",
      "so cuu",
      "bỏng",
      "bong",
    ],
    reply:
      "Để xử lý vết thương ngoài da an toàn, hãy rửa sạch bằng nước muối sinh lý, sát khuẩn với Povidone-Iodine và băng kín bằng gạc vô trùng:",
    productKeywords: ["urgo", "povidone", "bao thach", "1life", "nuoc muoi"],
  },
  {
    keywords: [
      "đề kháng",
      "de khang",
      "vitamin",
      "mệt mỏi",
      "met moi",
      "bổ sung",
      "bo sung",
      "xương",
      "xuong",
      "canxi",
    ],
    reply:
      "Để nâng cao thể trạng và tăng cường hệ miễn dịch hàng ngày, bạn có thể tham khảo các dòng Vitamin & khoáng chất sau:",
    productKeywords: ["plusssz", "dhc", "centrum", "ostelin", "blackmores"],
  },
  {
    keywords: [
      "huyết áp",
      "huyet ap",
      "đường huyết",
      "duong huyet",
      "oxy",
      "spo2",
      "nhiệt kế",
      "nhiet ke",
      "máy đo",
      "may do",
    ],
    reply:
      "MediCare hiện có sẵn các thiết bị theo dõi sức khỏe tại nhà chính hãng giúp bạn chủ động kiểm tra chỉ số mỗi ngày:",
    productKeywords: ["omron", "microlife", "beurer", "accu-chek"],
  },
  {
    keywords: [
      "đau lưng",
      "dau lung",
      "vai gáy",
      "vai gay",
      "bong gân",
      "bong gan",
      "căng cơ",
      "cang co",
      "đau cơ",
      "dau co",
      "nhức mỏi",
      "nhuc moi",
    ],
    reply:
      "Với tình trạng đau mỏi cơ, vai gáy hoặc bong gân nhẹ, bạn có thể sử dụng cao dán giảm đau tại chỗ:",
    productKeywords: ["salonpas"],
  },
];

export function PharmacistChatbot() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: "Xin chào! Tôi là Trợ lý Dược sĩ MediCare. Tôi chỉ hỗ trợ tư vấn về sức khỏe, triệu chứng bệnh lý, thuốc và thiết bị y tế. Bạn đang cần hỗ trợ vấn đề sức khỏe nào?",
      suggestedProducts: [],
    },
  ]);

  useEffect(() => {
    getAllProducts()
      .then((data) => setProducts(data || []))
      .catch(() => setProducts([]));
  }, []);

  const normalize = (str = "") =>
    str
      .toLowerCase()
      .replace(/[\u0110\u0111đĐ]/g, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const matchKeyword = (rawLower, normText, kw) => {
    const normKw = normalize(kw);
    if (normKw.length <= 2) {
      const words = normText.split(" ");
      return words.includes(normKw);
    }
    return rawLower.includes(kw.toLowerCase()) || normText.includes(normKw);
  };

  const handleSend = (textOverride) => {
    const rawText = (textOverride ?? input).trim();
    if (!rawText) return;

    const userMsg = {
      id: Date.now(),
      sender: "user",
      text: rawText,
    };

    const rawLower = rawText.toLowerCase().trim();
    const normQuery = normalize(rawText);
    let botReplyText = "";
    let matchedProducts = [];

    const isGreetingOnly = GREETING_WORDS.some(
      (g) => rawLower === g || normQuery === normalize(g),
    );

    if (isGreetingOnly) {
      botReplyText =
        "Xin chào bạn! Tôi là Trợ lý Dược sĩ MediCare. Bạn vui lòng mô tả triệu chứng sức khỏe hoặc tên thuốc/thiết bị y tế cần tìm để tôi tư vấn nhé.";
    } else {
      const matchedRule = SYMPTOM_RULES.find((rule) =>
        rule.keywords.some((kw) => matchKeyword(rawLower, normQuery, kw)),
      );

      if (matchedRule) {
        botReplyText = matchedRule.reply;
        matchedProducts = products
          .filter((p) =>
            matchedRule.productKeywords.some((pk) =>
              normalize(`${p.name} ${p.desc}`).includes(pk),
            ),
          )
          .slice(0, 3);
      } else {
        const hasMedicalContext = MEDICAL_DOMAIN_KEYWORDS.some((kw) =>
          matchKeyword(rawLower, normQuery, kw),
        );

        const directProductMatches =
          normQuery.length >= 3
            ? products
                .filter((p) => {
                  const pRaw =
                    `${p.name} ${p.category} ${p.type}`.toLowerCase();
                  const pNorm = normalize(pRaw);
                  return pRaw.includes(rawLower) || pNorm.includes(normQuery);
                })
                .slice(0, 3)
            : [];

        if (directProductMatches.length > 0) {
          matchedProducts = directProductMatches;
          botReplyText = `Tôi tìm thấy ${matchedProducts.length} sản phẩm y tế phù hợp với "${rawText}" trong Tủ thuốc MediCare:`;
        } else if (hasMedicalContext) {
          botReplyText =
            "Tôi đã ghi nhận vấn đề sức khỏe của bạn nhưng hiện chưa có sản phẩm đặc trị khớp chính xác trong danh mục. Bạn có thể mô tả cụ thể hơn triệu chứng (VD: sốt, ho đờm, mỏi mắt, sơ cứu...) hoặc chọn gợi ý bên dưới để tôi hỗ trợ nhé!";
        } else {
          botReplyText =
            "Xin lỗi, tôi là Trợ lý Dược sĩ của MediCare nên chỉ có thể tư vấn các vấn đề liên quan đến Y tế, sức khỏe, triệu chứng bệnh lý, thuốc và thiết bị chăm sóc sức khỏe. Bạn vui lòng đặt câu hỏi thuộc lĩnh vực y tế nhé!";
        }
      }
    }

    const botMsg = {
      id: Date.now() + 1,
      sender: "bot",
      text: botReplyText,
      suggestedProducts: matchedProducts,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!textOverride) setInput("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[520px]">
          <div className="bg-emerald-600 text-white px-4 py-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold">Dược sĩ tư vấn 24/7</h3>
              <p className="text-[11px] text-emerald-100">
                Chuyên tư vấn y tế & dược phẩm
              </p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/90 hover:text-white text-xs font-bold px-2 py-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              Đóng
            </button>
          </div>

          <div className="p-3.5 space-y-3 overflow-y-auto flex-1 bg-gray-50 max-h-80">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed max-w-[85%] ${
                    msg.sender === "user"
                      ? "bg-emerald-600 text-white rounded-br-xs"
                      : "bg-white text-gray-800 border border-gray-200 rounded-bl-xs shadow-2xs"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.suggestedProducts?.length > 0 && (
                  <div className="mt-2 space-y-1.5 w-[88%]">
                    {msg.suggestedProducts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          setIsOpen(false);
                          navigate(`/products/${p.id}`);
                        }}
                        className="bg-white border border-emerald-200 hover:border-emerald-500 p-2 rounded-xl flex items-center gap-2.5 cursor-pointer transition-all shadow-2xs"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-10 h-10 object-contain bg-emerald-50 rounded-lg p-1 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-bold text-gray-900 truncate">
                            {p.name}
                          </p>
                          <p className="text-[11px] font-extrabold text-rose-600">
                            {Number(p.price || 0).toLocaleString("vi-VN")} đ
                          </p>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-600 shrink-0">
                          Xem
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="px-3 py-2 bg-white border-t border-gray-100 flex gap-1.5 overflow-x-auto">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="text-[11px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 border border-emerald-200"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-white border-t border-gray-200 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập triệu chứng hoặc tên thuốc..."
              className="flex-1 text-xs px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
            >
              Gửi
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="ml-auto block bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3 rounded-full shadow-lg transition-transform hover:scale-105 text-xs sm:text-sm"
      >
        Tư vấn Dược sĩ
      </button>
    </div>
  );
}
