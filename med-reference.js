/* ==========================================================================
   MyMedJourn — Bảng tra cứu Xét nghiệm & Công thức Lâm sàng Y khoa (Offline)
   Nguồn chuẩn:
   - Harrison's Principles of Internal Medicine, 21st Edition (McGraw Hill)
   - Sabiston Textbook of Surgery, 21st Edition (Elsevier)
   - KDIGO 2024 Clinical Practice Guideline for CKD (CKD-EPI 2021)
   - ATLS 10th Edition (American College of Surgeons)
   - BTS / IDSA-ATS CAP Guidelines (CURB-65)
   - WHO / IDI & WPRO (2000) BMI Classification for Asian Adults
   - Bộ Y tế Việt Nam — Hướng dẫn quy trình kỹ thuật xét nghiệm
   ========================================================================== */

window.LAB_CATEGORIES = [
  { id: "all", label: "Tất cả" },
  { id: "hematology", label: "Huyết học (CTM)" },
  { id: "coagulation", label: "Đông máu" },
  { id: "renal", label: "Thận & Điện giải" },
  { id: "liver", label: "Gan mật & Tụy" },
  { id: "metabolic", label: "Đường, Lipid & Tim mạch" },
  { id: "abg", label: "Khí máu động mạch (ABG)" },
  { id: "urine", label: "Nước tiểu (10 TS)" }
];

window.LAB_REFERENCE_DATA = [
  // 1. Huyết học (CTM) — Harrison's 21e Appendix & Bộ Y tế VN
  {
    category: "hematology",
    name: "Hồng cầu (RBC)",
    si: "Nam: 4.3 – 5.7 T/L\nNữ: 3.9 – 5.0 T/L",
    conv: "Nam: 4.3 – 5.7 ×10⁶/µL\nNữ: 3.9 – 5.0 ×10⁶/µL",
    note: "Giảm: thiếu máu, mất máu cấp. Tăng: đa hồng cầu, cô đặc máu, thiếu oxy mạn.",
    source: "Harrison's 21e"
  },
  {
    category: "hematology",
    name: "Hemoglobin (Hb / HGB)",
    si: "Nam: 130 – 170 g/L\nNữ: 120 – 150 g/L",
    conv: "Nam: 13.0 – 17.0 g/dL\nNữ: 12.0 – 15.0 g/dL",
    note: "Tiêu chuẩn chẩn đoán thiếu máu WHO: Nam < 130 g/L, Nữ < 120 g/L, Thai kỳ < 110 g/L.",
    source: "WHO / Harrison's 21e"
  },
  {
    category: "hematology",
    name: "Hematocrit (Hct)",
    si: "Nam: 0.39 – 0.49 L/L\nNữ: 0.35 – 0.45 L/L",
    conv: "Nam: 39 – 49%\nNữ: 35 – 45%",
    note: "Tăng trong sốt xuất huyết Dengue cô đặc máu (tăng ≥ 20% so với nền) hoặc đa hồng cầu.",
    source: "Harrison's 21e"
  },
  {
    category: "hematology",
    name: "Thể tích TB hồng cầu (MCV)",
    si: "80 – 100 fL",
    conv: "80 – 100 fL",
    note: "< 80 fL: hồng cầu nhỏ (thiếu sắt, Thalassemia). > 100 fL: hồng cầu to (thiếu B12, folate, rượu).",
    source: "Harrison's 21e"
  },
  {
    category: "hematology",
    name: "Lượng Hb TB hồng cầu (MCH)",
    si: "27 – 32 pg",
    conv: "27 – 32 pg/tế bào",
    note: "Giảm (< 27 pg): nhược sắc (thường đi kèm MCV giảm).",
    source: "Harrison's 21e"
  },
  {
    category: "hematology",
    name: "Nồng độ Hb TB hồng cầu (MCHC)",
    si: "320 – 360 g/L",
    conv: "32 – 36 g/dL",
    note: "Tăng trong bệnh hồng cầu hình cầu di truyền (Hereditary Spherocytosis).",
    source: "Harrison's 21e"
  },
  {
    category: "hematology",
    name: "Bạch cầu (WBC)",
    si: "4.0 – 10.0 G/L",
    conv: "4,000 – 10,000 /µL",
    note: "Tăng: nhiễm khuẩn, viêm, corticoid, bệnh bạch cầu. Giảm: nhiễm virus, suy tủy, sốc nhiễm khuẩn nặng.",
    source: "Harrison's 21e"
  },
  {
    category: "hematology",
    name: "Bạch cầu đa nhân trung tính (NEU)",
    si: "1.8 – 7.5 G/L (45 – 75%)",
    conv: "1,800 – 7,500 /µL",
    note: "ANC < 1.5 G/L: giảm bạch cầu hạt; < 0.5 G/L: nguy cơ nhiễm trùng nặng rất cao.",
    source: "Harrison's 21e"
  },
  {
    category: "hematology",
    name: "Bạch cầu Lympho (LYM)",
    si: "1.0 – 4.0 G/L (20 – 45%)",
    conv: "1,000 – 4,000 /µL",
    note: "Tăng trong nhiễm virus, lao, CLL. Giảm trong HIV, corticoid, nhiễm khuẩn nặng.",
    source: "Harrison's 21e"
  },
  {
    category: "hematology",
    name: "Tiểu cầu (PLT)",
    si: "150 – 400 G/L",
    conv: "150,000 – 400,000 /µL",
    note: "< 50 G/L: nguy cơ chảy máu khi thủ thuật/phẫu thuật. < 20 G/L: nguy cơ xuất huyết tự phát.",
    source: "Harrison's 21e"
  },
  {
    category: "hematology",
    name: "Hồng cầu lưới (Reticulocyte)",
    si: "0.5 – 2.0% (25 – 85 G/L)",
    conv: "0.5 – 2.0%",
    note: "Đánh giá đáp ứng tủy xương trong thiếu máu (tăng trong tán huyết/mất máu; giảm trong suy tủy/thiếu nguyên liệu).",
    source: "Harrison's 21e"
  },

  // 2. Đông máu — Harrison's 21e
  {
    category: "coagulation",
    name: "PT (Prothrombin Time) / %",
    si: "11 – 13.5 giây (70 – 140%)",
    conv: "11 – 13.5 s",
    note: "Đánh giá con đường ngoại sinh (yếu tố VII, X, V, II, I), chức năng tổng hợp gan và thuốc kháng Vitamin K.",
    source: "Harrison's 21e"
  },
  {
    category: "coagulation",
    name: "INR (International Normalized Ratio)",
    si: "0.8 – 1.2",
    conv: "Đích Warfarin: 2.0 – 3.0",
    note: "Đích 2.5 – 3.5 ở bệnh nhân van tim cơ học hai lá. INR > 1.5 kèm bệnh não gan gợi ý suy gan cấp.",
    source: "Harrison's 21e"
  },
  {
    category: "coagulation",
    name: "aPTT (TCK)",
    si: "25 – 35 giây (rAPTT < 1.2)",
    conv: "25 – 35 s",
    note: "Đánh giá con đường nội sinh (XII, XI, IX, VIII) và theo dõi Heparin không phân đoạn (UFH).",
    source: "Harrison's 21e"
  },
  {
    category: "coagulation",
    name: "Fibrinogen",
    si: "2.0 – 4.0 g/L",
    conv: "200 – 400 mg/dL",
    note: "Giảm (< 1.5 g/L) trong DIC, suy gan nặng, tiêu sợi huyết. Tăng trong phản ứng viêm cấp.",
    source: "Harrison's 21e"
  },
  {
    category: "coagulation",
    name: "D-dimer",
    si: "< 500 ng/mL FEU (< 0.5 mg/L)",
    conv: "< 0.5 µg/mL",
    note: "Giá trị tiên đoán âm cao để loại trừ DVT/PE ở nhóm nguy cơ thấp–trung bình (tuổi > 50: tuổi × 10 ng/mL).",
    source: "Harrison's 21e"
  },

  // 3. Thận & Điện giải — Harrison's 21e & KDIGO 2024
  {
    category: "renal",
    name: "Urea (Urê máu)",
    si: "2.5 – 7.5 mmol/L",
    conv: "BUN: 7 – 20 mg/dL",
    note: "Tăng > 7 mmol/L là tiêu chí 'U' trong CURB-65. Tỷ lệ BUN/Cr > 20 gợi ý tổn thương thận trước thận hoặc XHTH trên.",
    source: "Harrison's 21e"
  },
  {
    category: "renal",
    name: "Creatinine huyết thanh",
    si: "Nam: 62 – 106 µmol/L\nNữ: 44 – 80 µmol/L",
    conv: "Nam: 0.7 – 1.2 mg/dL\nNữ: 0.5 – 0.9 mg/dL",
    note: "Quy đổi: mg/dL × 88.4 = µmol/L. Chẩn đoán AKI (KDIGO): tăng ≥ 26.5 µmol/L trong 48h hoặc ≥ 1.5 lần nền trong 7 ngày.",
    source: "KDIGO / Harrison's 21e"
  },
  {
    category: "renal",
    name: "eGFR (Độ lọc cầu thận ước tính)",
    si: "≥ 90 mL/phút/1.73 m²",
    conv: "≥ 90 mL/min/1.73 m²",
    note: "eGFR < 60 kéo dài ≥ 3 tháng là tiêu chuẩn bệnh thận mạn (CKD). Tính bằng CKD-EPI 2021.",
    source: "KDIGO 2024"
  },
  {
    category: "renal",
    name: "Acid Uric máu",
    si: "Nam: 210 – 420 µmol/L\nNữ: 150 – 360 µmol/L",
    conv: "Nam: 3.5 – 7.0 mg/dL\nNữ: 2.5 – 6.0 mg/dL",
    note: "Tăng trong Gout, hội chứng ly giải u, suy thận, lợi tiểu thiazide.",
    source: "Harrison's 21e"
  },
  {
    category: "renal",
    name: "Natri máu (Na⁺)",
    si: "135 – 145 mmol/L",
    conv: "135 – 145 mEq/L",
    note: "Hạ Na máu nặng (< 120–125) dễ gây phù não/co giật. Tốc độ bù không vượt quá 8–10 mmol/L/24h để tránh ODS.",
    source: "Harrison's 21e"
  },
  {
    category: "renal",
    name: "Kali máu (K⁺)",
    si: "3.5 – 5.0 mmol/L",
    conv: "3.5 – 5.0 mEq/L",
    note: "K⁺ > 5.5 hoặc thay đổi ECG (T cao nhọn, QRS giãn): cấp cứu tăng Kali máu. K⁺ < 3.0: nguy cơ loạn nhịp thất.",
    source: "Harrison's 21e"
  },
  {
    category: "renal",
    name: "Clo máu (Cl⁻)",
    si: "98 – 107 mmol/L",
    conv: "98 – 107 mEq/L",
    note: "Dùng tính Anion Gap. Tăng trong toan chuyển hóa không tăng AG (tiêu chảy, RTA, truyền nhiều NaCl 0.9%).",
    source: "Harrison's 21e"
  },
  {
    category: "renal",
    name: "Canxi toàn phần (Ca²⁺)",
    si: "2.15 – 2.55 mmol/L",
    conv: "8.6 – 10.2 mg/dL",
    note: "Luôn hiệu chỉnh theo Albumin máu nếu Albumin < 40 g/L (hoặc định lượng trực tiếp Ca²⁺ ion hóa).",
    source: "Harrison's 21e"
  },
  {
    category: "renal",
    name: "Canxi ion hóa (Ca²⁺ tự do)",
    si: "1.12 – 1.32 mmol/L",
    conv: "4.5 – 5.3 mg/dL",
    note: "Phản ánh chính xác hoạt tính sinh học của Canxi, đặc biệt ở BN ICU hoặc rối loạn pH/Albumin.",
    source: "Harrison's 21e"
  },
  {
    category: "renal",
    name: "Magie máu (Mg²⁺)",
    si: "0.70 – 1.05 mmol/L",
    conv: "1.7 – 2.5 mg/dL",
    note: "Hạ Mg²⁺ thường gây hạ K⁺ và hạ Ca²⁺ kháng trị; nguy cơ xoắn đỉnh (Torsades de pointes).",
    source: "Harrison's 21e"
  },

  // 4. Gan mật & Tụy — Harrison's 21e & Sabiston 21e
  {
    category: "liver",
    name: "AST (SGOT)",
    si: "Nam: < 40 U/L · Nữ: < 32 U/L",
    conv: "10 – 40 U/L",
    note: "Tăng trong tổn thương tế bào gan, cơ tim, cơ vân. Tỷ lệ AST/ALT > 2 gợi ý viêm gan do rượu.",
    source: "Harrison's 21e"
  },
  {
    category: "liver",
    name: "ALT (SGPT)",
    si: "Nam: < 41 U/L · Nữ: < 33 U/L",
    conv: "7 – 41 U/L",
    note: "Đặc hiệu cho tế bào gan hơn AST. Tăng rất cao (> 1000 U/L): viêm gan virus cấp, ngộ độc paracetamol, gan thiếu máu.",
    source: "Harrison's 21e"
  },
  {
    category: "liver",
    name: "GGT (Gamma-GT)",
    si: "Nam: < 60 U/L · Nữ: < 40 U/L",
    conv: "9 – 60 U/L",
    note: "Nhạy với tắc mật và nghiện rượu. Giúp xác nhận nguồn gốc gan mật khi ALP tăng.",
    source: "Harrison's 21e"
  },
  {
    category: "liver",
    name: "ALP (Phosphatase kiềm)",
    si: "40 – 129 U/L",
    conv: "40 – 129 U/L",
    note: "Tăng rõ trong hội chứng ứ mật (sỏi OMC, u đầu tụy, xơ gan mật) hoặc bệnh lý xương.",
    source: "Harrison's 21e"
  },
  {
    category: "liver",
    name: "Bilirubin toàn phần",
    si: "< 17.1 µmol/L",
    conv: "< 1.0 mg/dL",
    note: "Vàng da lâm sàng thường xuất hiện khi Bilirubin TP > 34–43 µmol/L (> 2.0–2.5 mg/dL).",
    source: "Harrison's 21e"
  },
  {
    category: "liver",
    name: "Bilirubin trực tiếp (liên hợp)",
    si: "< 5.1 µmol/L",
    conv: "< 0.3 mg/dL",
    note: "Tăng ưu thế (> 50% TP): tắc mật sau gan hoặc tổn thương tế bào gan. Tăng gián tiếp: tán huyết, hội chứng Gilbert.",
    source: "Harrison's 21e"
  },
  {
    category: "liver",
    name: "Albumin huyết thanh",
    si: "35 – 50 g/L",
    conv: "3.5 – 5.0 g/dL",
    note: "Phản ánh chức năng tổng hợp gan (bán hủy ~20 ngày), tình trạng dinh dưỡng, hội chứng thận hư.",
    source: "Harrison's 21e"
  },
  {
    category: "liver",
    name: "Amylase / Lipase máu",
    si: "Amylase: 28 – 100 U/L\nLipase: 13 – 60 U/L",
    conv: "Tăng ≥ 3× ULN",
    note: "Tiêu chuẩn Atlanta chẩn đoán viêm tụy cấp: Amylase hoặc Lipase ≥ 3 lần giới hạn trên bình thường (Lipase đặc hiệu hơn).",
    source: "Sabiston 21e / Harrison's 21e"
  },

  // 5. Đường huyết, Lipid & Tim mạch — ADA / ESC / Harrison's 21e
  {
    category: "metabolic",
    name: "Glucose máu đói",
    si: "3.9 – 5.5 mmol/L",
    conv: "70 – 99 mg/dL",
    note: "Rối loạn đường huyết đói: 5.6 – 6.9 mmol/L. Đái tháo đường (ADA): ≥ 7.0 mmol/L (≥ 126 mg/dL).",
    source: "ADA / Harrison's 21e"
  },
  {
    category: "metabolic",
    name: "HbA1c",
    si: "< 5.7% (< 39 mmol/mol)",
    conv: "Tiền ĐTĐ: 5.7 – 6.4%\nĐTĐ: ≥ 6.5%",
    note: "Phản ánh kiểm soát đường huyết trung bình 2–3 tháng qua. Đích điều trị chung thường < 7.0%.",
    source: "ADA / Harrison's 21e"
  },
  {
    category: "metabolic",
    name: "Bộ Lipid máu (đói)",
    si: "TC < 5.2 · TG < 1.7\nLDL < 2.6 · HDL > 1.0 mmol/L",
    conv: "TC < 200 · TG < 150\nLDL < 100 · HDL > 40 mg/dL",
    note: "Đích LDL-C tùy phân tầng nguy cơ tim mạch (nguy cơ rất cao < 1.4 mmol/L theo ESC).",
    source: "ESC / Harrison's 21e"
  },
  {
    category: "metabolic",
    name: "hs-Troponin T / I",
    si: "hs-cTnT < 14 ng/L\nhs-cTnI < 19–34 ng/L (tùy kit)",
    conv: "Ngưỡng bách phân vị 99",
    note: "Động học tăng/giảm Troponin + bằng chứng thiếu máu cục bộ cơ tim là tiêu chuẩn chẩn đoán NMCT cấp (4th UDMI).",
    source: "ESC / Harrison's 21e"
  },
  {
    category: "metabolic",
    name: "NT-proBNP",
    si: "Loại trừ suy tim cấp: < 300 pg/mL\nLoại trừ mạn: < 125 pg/mL",
    conv: "Ngưỡng chẩn đoán tăng theo tuổi",
    note: "Ngưỡng gợi ý suy tim cấp theo tuổi: < 50t > 450; 50–75t > 900; > 75t > 1800 pg/mL.",
    source: "ESC Heart Failure / Harrison's 21e"
  },
  {
    category: "metabolic",
    name: "CRP / Procalcitonin (PCT)",
    si: "CRP < 5 mg/L\nPCT < 0.05 ng/mL",
    conv: "PCT > 0.5 ng/mL: gợi ý NK hệ thống",
    note: "PCT > 2.0 ng/mL gợi ý cao nhiễm khuẩn huyết/sốc nhiễm khuẩn do vi khuẩn; giúp định hướng xuống thang kháng sinh.",
    source: "Harrison's 21e"
  },

  // 6. Khí máu động mạch (ABG) — Harrison's 21e
  {
    category: "abg",
    name: "pH động mạch",
    si: "7.35 – 7.45",
    conv: "7.35 – 7.45",
    note: "< 7.35: toan máu (acidemia). > 7.45: kiềm máu (alkalemia). pH < 7.20 đe dọa suy tuần hoàn.",
    source: "Harrison's 21e"
  },
  {
    category: "abg",
    name: "PaCO₂",
    si: "35 – 45 mmHg (4.7 – 6.0 kPa)",
    conv: "35 – 45 mmHg",
    note: "Thành phần hô hấp. Tăng (> 45): giảm thông khí/toan hô hấp (COPD đợt cấp). Giảm (< 35): tăng thông khí/kiềm hô hấp.",
    source: "Harrison's 21e"
  },
  {
    category: "abg",
    name: "PaO₂",
    si: "80 – 100 mmHg (FiO₂ 21%)",
    conv: "80 – 100 mmHg",
    note: "< 60 mmHg: suy hô hấp giảm oxy máu. Đánh giá ARDS qua tỷ số PaO₂/FiO₂ (≤ 300 mmHg).",
    source: "Harrison's 21e"
  },
  {
    category: "abg",
    name: "HCO₃⁻ (Bicarbonate)",
    si: "22 – 26 mmol/L",
    conv: "22 – 26 mEq/L",
    note: "Thành phần chuyển hóa. Giảm: toan chuyển hóa hoặc bù trừ kiềm hô hấp. Tăng: kiềm chuyển hóa hoặc bù trừ toan hô hấp.",
    source: "Harrison's 21e"
  },
  {
    category: "abg",
    name: "Kiềm dư (Base Excess - BE)",
    si: "-2 đến +2 mmol/L",
    conv: "-2 đến +2 mEq/L",
    note: "< -2: thiếu hụt kiềm (toan chuyển hóa). > +2: dư kiềm (kiềm chuyển hóa).",
    source: "Harrison's 21e"
  },
  {
    category: "abg",
    name: "Lactate động mạch",
    si: "0.5 – 2.0 mmol/L",
    conv: "4.5 – 18 mg/dL",
    note: "> 2.0 mmol/L: giảm tưới máu mô (tiêu chuẩn sốc nhiễm khuẩn Sepsis-3 khi kèm cần vận mạch). > 4.0: tiên lượng nặng.",
    source: "Sepsis-3 / Harrison's 21e"
  },

  // 7. Tổng phân tích nước tiểu — Harrison's 21e & Bộ Y tế VN
  {
    category: "urine",
    name: "Tỷ trọng (SG) & pH nước tiểu",
    si: "SG: 1.005 – 1.030\npH: 4.5 – 8.0 (TB ~6.0)",
    conv: "SG cố định ~1.010: suy thận mạn",
    note: "SG tăng trong mất nước, đường niệu. pH kiềm kéo dài gặp trong nhiễm trùng tiểu do Proteus hoặc RTA.",
    source: "Harrison's 21e"
  },
  {
    category: "urine",
    name: "Protein / Glucose / Ketone niệu",
    si: "Âm tính (< 150 mg/24h)",
    conv: "Negative",
    note: "Protein (+) kéo dài: định lượng uPCR/uACR. Glucose (+) + Ketone (+): cảnh giác nhiễm toan ceton (DKA).",
    source: "Harrison's 21e"
  },
  {
    category: "urine",
    name: "Bạch cầu (LEU) & Nitrit niệu",
    si: "Âm tính",
    conv: "Negative",
    note: "LEU (+) + Nitrit (+) có độ đặc hiệu cao cho nhiễm khuẩn đường tiết niệu (vi khuẩn Gram âm họ Enterobacterales).",
    source: "Harrison's 21e"
  },
  {
    category: "urine",
    name: "Hồng cầu (BLD / ERY) niệu",
    si: "Âm tính (< 3 HC/quang trường ×40)",
    conv: "Negative",
    note: "Dương tính gặp trong sỏi tiết niệu, viêm cầu thận (HC biến dạng/trụ HC), u đường niệu, nhiễm trùng tiểu.",
    source: "Harrison's 21e"
  }
];
