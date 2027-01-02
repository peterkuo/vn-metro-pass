const messages = {
  vi: {
    name: 'Tiếng Việt',
    appTitle: 'Tính Vé Metro TP.HCM & Hà Nội',
    regionBadge: 'VN · Metro 2026',
    help: 'Hướng dẫn & cài đặt',
    language: 'Ngôn ngữ',
    share: 'Chia sẻ liên kết ứng dụng',
    shareResultBtn: 'Chia sẻ',
    shareIncludeScenarioLabel: 'Kèm số ngày đi lại & liên kết #-kịch bản khi chia sẻ',
    sharePublicText: 'Tính Vé Tháng Metro TP.HCM (Tuyến số 1) & Hà Nội (Tuyến 2A, 3.1): So sánh Vé tháng 30 ngày với Vé lượt không tiền mặt và tiền mặt 100% cục bộ.',
    shareCopied: 'Đã sao chép liên kết ứng dụng (không kèm dữ liệu đi lại cá nhân)',
    copySummary: 'Sao chép',
    exportCsvBtn: 'CSV',
    printBtn: 'In',
    reset: 'Đặt lại',
    close: 'Đóng',
    undo: 'Hoàn tác',
    copied: 'Đã sao chép tóm tắt',
    copiedSuccess: 'Đã sao chép tóm tắt và liên kết kịch bản',
    copyFallback: 'Không thể sao chép tự động — hãy sao chép văn bản bên dưới.',
    copyManualHint: 'Chọn và sao chép kết quả tính toán:',
    clear: 'Đặt lại',
    csvExported: 'Đã xuất tệp CSV',
    resetDone: 'Đã khôi phục ví dụ mặc định',
    storageRecoveryMsg: 'Cài đặt đã lưu có định dạng mới hơn hoặc lỗi. Đã khôi phục giá trị mặc định an toàn.',
    storageRecoverBtn: 'Xóa dữ liệu đã lưu',
    storageRecovered: 'Đã xóa dữ liệu đã lưu',
    errorRecovery: 'Đã xảy ra lỗi không mong muốn. Hãy đặt lại dữ liệu hoặc tải lại trang.',
    lawReviewText: 'Biểu giá Metro TP.HCM Tuyến 1 (QĐ 5327/QĐ-UBND, thu phí từ 2025-01-21) và Hà Nội Tuyến 2A, 3.1 (QĐ 3316 & 3553/QĐ-UBND, từ 2025-08-01). Hãy kiểm tra hurc.com.vn và hanoimetro.net.vn nếu có điều chỉnh mới.',

    heroLabel: 'Phương án vé Metro rẻ nhất trong 30 ngày',
    per30dSuffix: '/30 ngày',
    subMetricSavingsFmt: 'Tiết kiệm {savings}/30 ngày so với {next} · {perTrip}/lượt ({trips} lượt/30 ngày)',
    subMetricTieFmt: 'Bằng giá với {next} · {perTrip}/lượt ({trips} lượt/30 ngày)',
    subMetricZeroFmt: '0 lượt trong 30 ngày · Không phát sinh chi phí vé lượt',
    statusWinnerSavingsFmt: '{winner} · tiết kiệm {savings}',
    statusWinnerTieFmt: '{winner} · bằng giá',
    statusPaused: 'Tạm dừng tính — kiểm tra dữ liệu',

    optNameCashless: 'Vé lượt không tiền mặt',
    optNameCash: 'Vé lượt tiền mặt',
    optNameMonthlyStd: 'Vé tháng 30 ngày (Phổ thông)',
    optNameMonthlyStu: 'Vé tháng 30 ngày (HS–SV)',

    barCashlessLabel: 'Vé lượt không tiền mặt',
    barCashLabel: 'Vé lượt tiền mặt',
    barMonthlyLabel: 'Vé tháng 30 ngày',
    barCashlessLabelFmt: 'Không tiền mặt ({trips} lượt)',
    barCashLabelFmt: 'Tiền mặt ({trips} lượt)',
    barMonthlyStdLabel: 'Vé tháng (Phổ thông)',
    barMonthlyStuLabel: 'Vé tháng (HS–SV · −50%)',

    kpiTripsLabel: 'Ước tính số lượt / 30 ngày',
    kpiTripsFmt: '{total} lượt',
    kpiTripsSubFmt: '{days} ngày/tuần · +{extra} lượt thêm',
    kpiPerTripLabel: 'Chi phí thực tế / lượt',
    kpiPerTripSubFmt: 'Ước tính 12 tháng: {annual}',
    kpiBreakEvenLabel: 'Ngưỡng hòa vốn Vé tháng',
    kpiBreakEvenFmt: '{cashless} lượt (không tiền mặt)',
    kpiBreakEvenSubFmt: 'So với tiền mặt: {cash} lượt / 30 ngày',
    kpiCashlessSavingsLabel: 'Lợi thế không tiền mặt / 30 ngày',
    kpiCashlessSavingsSubFmt: 'Chênh lệch vé lẻ: {unitDiff}/lượt · Vé 1 ngày {dayPass}',

    presetLabel: 'Kịch bản nhanh (4 hồ sơ)',
    presetHcmcOccasional: 'TP.HCM Ít đi · 2 ng/t',
    presetHcmcFulltime: 'TP.HCM Đi làm · 5 ng/t',
    presetHcmcStudent: 'TP.HCM Sinh viên · Ngắn',
    presetHanoiDaily: 'Hà Nội 2A · 6 ng/t',

    lineLabel: 'Tuyến Metro (TP.HCM & Hà Nội)',
    lineHcmcL1Btn: 'TP.HCM Tuyến 1',
    lineHnL2aBtn: 'Hà Nội 2A (Cát Linh)',
    lineHnL3Btn: 'Hà Nội 3.1 (Nhổn)',
    lineHcmcL1Short: 'TP.HCM Metro số 1 (Bến Thành – Suối Tiên)',
    lineHnL2aShort: 'Hà Nội Metro 2A (Cát Linh – Hà Đông)',
    lineHnL3Short: 'Hà Nội Metro 3.1 (Nhổn – Cầu Giấy)',

    distanceLabel: 'Cự ly chặng đi tiêu biểu',
    distShortBtn: 'Chặng ngắn',
    distMediumBtn: 'Trung bình',
    distFullBtn: 'Toàn tuyến',
    distShortShort: 'Chặng ngắn',
    distMediumShort: 'Trung bình',
    distFullShort: 'Toàn tuyến',

    tierLabel: 'Đối tượng hành khách',
    tierStdBtn: 'Phổ thông (100%)',
    tierStuBtn: 'HS–SV / Ưu tiên (50%)',
    tierStdShort: 'Phổ thông',
    tierStuShort: 'HS–SV / Ưu tiên (−50%)',

    tierHintHcmcFmt: '{line} · {dist}: Không tiền mặt {cashless}/lượt · Tiền mặt {cash}/lượt · Vé tháng {monthly} · Tham khảo: 1 ngày {dayPass}, 3 ngày {multiPass}.',
    tierHintHanoiFmt: '{line} · {dist}: Không tiền mặt {cashless}/lượt · Tiền mặt {cash}/lượt · Vé tháng {monthly} · Tham khảo: 1 ngày {dayPass}, tuần {multiPass}.',

    weekdayDaysLabel: 'Ngày đi trong tuần (0–5)',
    weekendDaysLabel: 'Ngày cuối tuần (0–2)',
    extraTripsLabel: 'Lượt đi thêm / 30 ngày (0–40)',

    insightExactTieFmt: 'Với {trips} lượt/30 ngày, {winner} và {next} có chi phí bằng nhau đúng {best} — đúng ngưỡng hòa vốn (chênh lệch 0 ₫).',
    insightZeroTripsFmt: 'Với 0 lượt/30 ngày, không cần mua vé tháng — tránh được chi phí {monthly} của {monthlyName}.',
    insightCashlessWinsFmt: 'Với {trips} lượt/30 ngày, {winner} ({cashlessTotal}) rẻ nhất — tiết kiệm {savings} so với {next} ({nextCost}). Bạn vẫn dưới ngưỡng hòa vốn {beCashless} lượt/30 ngày của Vé tháng.',
    insightCashWinsFmt: 'Với {trips} lượt/30 ngày, {winner} ({cashTotal}) rẻ nhất — tiết kiệm {savings} so với {next} ({nextCost}).',
    insightMonthlyWinsFmt: 'Với {trips} lượt/30 ngày, {winner} ({monthlyTotal}) rẻ nhất — tiết kiệm {savings} so với {next} ({nextCost}) và {vsCash} so với vé lượt tiền mặt ({cashTotal}), chỉ còn {perTrip}/lượt.',

    invalidIntFmt: 'Nhập số nguyên từ {min} đến {max}.',
    dateNotApplicableHint: 'Ngày đánh giá nằm ngoài giai đoạn hiệu lực biểu giá Metro 2025–2026.',

    formulaRuleBar: 'Số nguyên VND chính xác (BigInt, 0 chữ số thập phân) · QĐ 5327 TP.HCM & QĐ 3316/3553 Hà Nội · 100% cục bộ',
    traceLabel: 'Bộ quy tắc đang áp dụng:',
    disclaimerShort: 'So sánh 3 phương án thuần trong 30 ngày (Vé lượt không tiền mặt, Vé lượt tiền mặt, Vé tháng đơn tuyến) theo biểu giá chính thức TP.HCM (từ 2025-01-21) và Hà Nội (từ 2025-08-01). Không gồm vé liên thông metro+buýt hay đối tượng miễn phí.',

    rulesHeading: 'Biểu giá chính thức Metro TP.HCM & Hà Nội (2025–2026)',
    rulesBody: 'TP.HCM Metro Tuyến số 1 (Bến Thành – Suối Tiên, QĐ 5327/QĐ-UBND, thu phí thương mại từ 21/01/2025, hurc.com.vn): vé lượt không tiền mặt 6.000–19.000 ₫, tiền mặt 7.000–20.000 ₫ (giảm 1.000 ₫/lượt khi dùng thẻ EMV/QR/app); vé 1 ngày 40.000 ₫; vé 3 ngày 90.000 ₫; vé tháng phổ thông 300.000 ₫, HS–SV 150.000 ₫. Hà Nội Metro Tuyến 2A (Cát Linh – Hà Đông) & Tuyến 3.1 (Nhổn – Cầu Giấy) theo QĐ 3316/QĐ-UBND & QĐ 3553/QĐ-UBND hiệu lực từ 01/08/2025 (hanoimetro.net.vn): Tuyến 2A vé lượt tiền mặt 9.000–19.000 ₫ / không tiền mặt 8.595–18.625 ₫; Tuyến 3.1 tiền mặt 9.000–15.000 ₫ / không tiền mặt 8.680–14.290 ₫; vé ngày 40.000 ₫; vé tuần 160.000 ₫; vé tháng đơn tuyến phổ thông 280.000 ₫, ưu tiên/HS–SV 140.000 ₫.',
    scopeHeading: 'Phạm vi tính toán & các trường hợp ngoại lệ',
    scopeBody: 'Mỗi ngày đi lại được tính 2 lượt (đi và về); tổng lượt định kỳ trong 30 ngày làm tròn một bước HALF_UP((ngày/tuần × 2 × 30) / 7) + lượt đi thêm. Tuyến 1 TP.HCM dùng mức Ngắn (6.000/7.000 ₫), Trung bình đại diện giữa khung (12.000/13.000 ₫ trong khung QĐ 5327) và Toàn tuyến (19.000/20.000 ₫); Tuyến 2A & 3.1 Hà Nội dùng đúng cặp ga Phụ lục III mục 2 QĐ 3316/3553. Công cụ không tự trừ ngày miễn vé dịp lễ/Tết (tự loại lượt miễn phí khỏi lượt trả tiền), không tính tổ hợp ghép vé 1 ngày / 3 ngày / vé tuần, vé tháng liên thông metro + xe buýt Hà Nội (500.000 ₫ phổ thông / 250.000 ₫ ưu tiên) hoặc diện miễn phí (trẻ em dưới 6 tuổi, người cao tuổi từ 60 tuổi, người khuyết tật, người có công).',
    disclaimerHeading: 'Miễn trừ trách nhiệm & quyền riêng tư',
    disclaimerBody: 'Mọi phép tính chạy 100% cục bộ ngay trên trình duyệt, không gửi dữ liệu lên máy chủ. Nút Chia sẻ mặc định chỉ sao chép liên kết ứng dụng mà không kèm số ngày đi lại hay chi phí của bạn, trừ khi bạn chủ động bật tùy chọn đính kèm kịch bản. Luôn đối chiếu biểu giá cập nhật tại hurc.com.vn và hanoimetro.net.vn.',

    summaryTemplate: 'Vé Metro Việt Nam ({line}, {dist}, {tier}) · {days} ngày/tuần + {extra} lượt thêm ({trips} lượt/30 ngày)\nTối ưu nhất: {winner} ({best}/30 ngày · {perTrip}/lượt, tiết kiệm {savings} vs {next})\nKhông tiền mặt: {cashlessTotal} | Tiền mặt: {cashTotal} | Vé tháng: {monthlyTotal}',
    csvColItem: 'Hạng mục',
    csvColValue: 'Giá trị',
    csvColUnit: 'Đơn vị',
    csvRowLowestCost: 'Chi phí thấp nhất (30 ngày)',
    csvRowSavingsNext: 'Tiết kiệm so với phương án thứ hai',
    csvUnitLine: 'tuyến',
    csvUnitDist: 'cự ly',
    csvUnitTier: 'đối tượng',
    csvUnitDaysWk: 'ngày/tuần',
    csvUnitTrips30d: 'lượt/30 ngày',
    csvUnitVnd30d: 'VND/30 ngày',
    csvUnitVndTrip: 'VND/lượt',
    csvUnitVndYr: 'VND/12 tháng',
    csvUnitOption: 'phương án',

    checkUpdate: 'Kiểm tra và cài đặt cập nhật',
    checking: 'Đang kiểm tra cập nhật…',
    latest: 'Bạn đang dùng phiên bản mới nhất.',
    updated: 'Đã cập nhật. Mở lại ứng dụng để sử dụng phiên bản mới.',
    updateFailed: 'Không thể kiểm tra cập nhật lúc này.',
    updates: 'Ứng dụng đã cài đặt chỉ cập nhật khi bạn nhấn “Kiểm tra và cài đặt cập nhật”.',
    browserUpdates: 'Phiên bản trên trình duyệt sẽ cập nhật khi có mạng. Tải tệp HTML để lưu bản ngoại tuyến cố định.',
    download: 'Tải bản HTML ngoại tuyến',
    downloadHelp: 'Lưu một tệp HTML độc lập hoạt động hoàn toàn không cần Internet.',
    fixedVersion: 'Đây là tệp HTML ngoại tuyến cố định. Tệp này không bao giờ tự động cập nhật.',
    pastTitle: 'Lịch sử phiên bản',
    pastCurrent: 'Phiên bản hiện tại',
    pastHint: 'Các bản lưu trữ cũ chỉ được tải khi bạn mở mục này.',
    openPast: 'Mở',
    savePast: 'Lưu',
    pastAll: 'Xem tất cả phiên bản',
    pastLoading: 'Đang tải lịch sử phiên bản…',
    pastEmpty: 'Chưa có phiên bản lưu trữ nào.',
    pastUnavailable: 'Lịch sử phiên bản không khả dụng khi ngoại tuyến.',
    installApple: 'Mở bằng Safari, chạm nút Chia sẻ và chọn “Thêm vào Màn hình chính”.',
    installAndroid: 'Mở bằng Chrome, mở trình đơn và chọn “Cài đặt ứng dụng” hoặc “Thêm vào Màn hình chính”.',
    author: "TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.",
    moreApps: 'Xem thêm ứng dụng của TaiOne ↗',
    moreAppsAria: 'Khám phá thêm ứng dụng của TaiOne',
    feedback: 'Báo lỗi / góp ý / đề xuất'
  },
  en: {
    name: 'English',
    appTitle: 'Vietnam Metro Pass Calculator',
    regionBadge: 'VN · Metro 2026',
    help: 'Help & settings',
    language: 'Language',
    share: 'Share app link',
    shareResultBtn: 'Share',
    shareIncludeScenarioLabel: 'Include my commute days & #-scenario link when sharing',
    sharePublicText: 'Vietnam Metro Pass Calculator (HCMC Line 1 & Hanoi Line 2A/3.1): Compare 30-Day Monthly Pass vs Cashless & Cash Single Tickets 100% locally.',
    shareCopied: 'App link copied (without personal commute inputs)',
    copySummary: 'Copy',
    exportCsvBtn: 'CSV',
    printBtn: 'Print',
    reset: 'Reset',
    close: 'Close',
    undo: 'Undo',
    copied: 'Summary copied',
    copiedSuccess: 'Summary and scenario link copied',
    copyFallback: 'Automatic copy unavailable — copy the selected text below.',
    copyManualHint: 'Select and copy the calculation:',
    clear: 'Reset',
    csvExported: 'CSV exported',
    resetDone: 'Reset to default example',
    storageRecoveryMsg: 'Saved settings used a newer or unreadable format. Safe defaults are active.',
    storageRecoverBtn: 'Reset saved data',
    storageRecovered: 'Saved data cleared',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    lawReviewText: 'Official HCMC Metro Line 1 tariff (Decision 5327/QD-UBND, commercial fares from 2025-01-21) & Hanoi Metro Lines 2A/3.1 (Decisions 3316 & 3553/QD-UBND, effective 2025-08-01). Verify hurc.com.vn & hanoimetro.net.vn for updates.',

    heroLabel: 'Cheapest Metro ticket option per 30 days',
    per30dSuffix: '/30d',
    subMetricSavingsFmt: 'Saves {savings}/30d vs {next} · {perTrip}/trip ({trips} trips/30d)',
    subMetricTieFmt: 'Exact tie with {next} · {perTrip}/trip ({trips} trips/30d)',
    subMetricZeroFmt: '0 trips in 30 days · No pay-per-ride spend',
    statusWinnerSavingsFmt: '{winner} · save {savings}',
    statusWinnerTieFmt: '{winner} · exact tie',
    statusPaused: 'Calculation paused — check input',

    optNameCashless: 'Cashless Single Tickets',
    optNameCash: 'Cash Single Tickets',
    optNameMonthlyStd: '30-Day Monthly Pass (Standard)',
    optNameMonthlyStu: '30-Day Monthly Pass (Student)',

    barCashlessLabel: 'Cashless Single Tickets',
    barCashLabel: 'Cash Single Tickets',
    barMonthlyLabel: '30-Day Monthly Pass',
    barCashlessLabelFmt: 'Cashless ({trips} trips)',
    barCashLabelFmt: 'Cash ({trips} trips)',
    barMonthlyStdLabel: 'Monthly Pass (Standard)',
    barMonthlyStuLabel: 'Monthly Pass (Student · −50%)',

    kpiTripsLabel: 'Estimated trips / 30 days',
    kpiTripsFmt: '{total} trips',
    kpiTripsSubFmt: '{days} d/wk · +{extra} extra trips',
    kpiPerTripLabel: 'Effective cost / trip',
    kpiPerTripSubFmt: '12-month annualized: {annual}',
    kpiBreakEvenLabel: 'Monthly Pass break-even',
    kpiBreakEvenFmt: '{cashless} trips (cashless)',
    kpiBreakEvenSubFmt: 'Vs cash single: {cash} trips / 30d',
    kpiCashlessSavingsLabel: 'Cashless vs Cash savings / 30d',
    kpiCashlessSavingsSubFmt: 'Single diff: {unitDiff}/trip · 1-Day pass {dayPass}',

    presetLabel: 'Quick scenarios (4 profiles)',
    presetHcmcOccasional: 'HCMC Occasional · 2 d/w',
    presetHcmcFulltime: 'HCMC Full-time · 5 d/w',
    presetHcmcStudent: 'HCMC Student · Short',
    presetHanoiDaily: 'Hanoi 2A · 6 d/w',

    lineLabel: 'Metro Line (HCMC & Hanoi)',
    lineHcmcL1Btn: 'HCMC Line 1',
    lineHnL2aBtn: 'Hanoi 2A (Cat Linh)',
    lineHnL3Btn: 'Hanoi 3.1 (Nhon)',
    lineHcmcL1Short: 'HCMC Metro Line 1 (Ben Thanh – Suoi Tien)',
    lineHnL2aShort: 'Hanoi Metro Line 2A (Cat Linh – Ha Dong)',
    lineHnL3Short: 'Hanoi Metro Line 3.1 (Nhon – Cau Giay)',

    distanceLabel: 'Typical trip distance band',
    distShortBtn: 'Short',
    distMediumBtn: 'Medium',
    distFullBtn: 'Full line',
    distShortShort: 'Short band',
    distMediumShort: 'Medium band',
    distFullShort: 'Full line',

    tierLabel: 'Passenger fare tier',
    tierStdBtn: 'Standard (100%)',
    tierStuBtn: 'Student / Priority (50%)',
    tierStdShort: 'Standard',
    tierStuShort: 'Student / Priority (−50%)',

    tierHintHcmcFmt: '{line} · {dist}: Cashless {cashless}/trip · Cash {cash}/trip · Monthly {monthly} · Ref: 1-Day {dayPass}, 3-Day {multiPass}.',
    tierHintHanoiFmt: '{line} · {dist}: Cashless {cashless}/trip · Cash {cash}/trip · Monthly {monthly} · Ref: 1-Day {dayPass}, Weekly {multiPass}.',

    weekdayDaysLabel: 'Weekday commute days (0–5)',
    weekendDaysLabel: 'Weekend commute days (0–2)',
    extraTripsLabel: 'Extra trips / 30 days (0–40)',

    insightExactTieFmt: 'At {trips} trips/30d, {winner} and {next} cost the exact same ({best}) — exact break-even tie (VND 0 difference).',
    insightZeroTripsFmt: 'At 0 trips/30d, no pass is needed — avoiding the {monthly} cost of {monthlyName}.',
    insightCashlessWinsFmt: 'At {trips} trips/30d, {winner} ({cashlessTotal}) win by {savings} vs {next} ({nextCost}). You stay below the {beCashless}-trip Monthly Pass break-even.',
    insightCashWinsFmt: 'At {trips} trips/30d, {winner} ({cashTotal}) win by {savings} vs {next} ({nextCost}).',
    insightMonthlyWinsFmt: 'At {trips} trips/30d, {winner} ({monthlyTotal}) wins by {savings} vs {next} ({nextCost}) and saves {vsCash} vs cash singles ({cashTotal}), averaging {perTrip}/trip.',

    invalidIntFmt: 'Enter a whole number between {min} and {max}.',
    dateNotApplicableHint: 'Evaluation date is outside the active 2025–2026 Vietnam Metro tariff window.',

    formulaRuleBar: 'Exact integer VND arithmetic (BigInt, 0 decimals) · HCMC Dec. 5327 & Hanoi Dec. 3316/3553 · 100% local',
    traceLabel: 'Active rule set:',
    disclaimerShort: 'Compares 3 pure 30-day strategies (Cashless Single, Cash Single, single-line Monthly Pass) using official HCMC (from 2025-01-21) & Hanoi (from 2025-08-01) tariffs. Excludes multimodal bus+metro passes and free-fare categories.',

    rulesHeading: 'Official HCMC & Hanoi Metro Tariffs (2025–2026)',
    rulesBody: 'HCMC Metro Line 1 (Ben Thanh – Suoi Tien, Decision 5327/QD-UBND, commercial fares from 2025-01-21, hurc.com.vn): Cashless single 6,000–19,000 VND, Cash single 7,000–20,000 VND (1,000 VND cashless discount per trip); 1-Day pass 40,000 VND; 3-Day pass 90,000 VND; Monthly pass 300,000 VND standard / 150,000 VND student (50% off). Hanoi Metro Line 2A (Cat Linh – Ha Dong) & Line 3.1 (Nhon – Cau Giay) under Decisions 3316/QD-UBND & 3553/QD-UBND effective 2025-08-01 (hanoimetro.net.vn): Line 2A cash 9,000–19,000 VND / cashless 8,595–18,625 VND; Line 3.1 cash 9,000–15,000 VND / cashless 8,680–14,290 VND; 1-Day pass 40,000 VND; Weekly pass 160,000 VND; single-line Monthly pass 280,000 VND standard / 140,000 VND priority/student.',
    scopeHeading: 'Calculation scope & exclusions',
    scopeBody: 'Each commute day counts as 2 trips (round trip). Recurring 30-day commute trips use single-step rounding HALF_UP((weeklyDays × 2 × 30) / 7) plus extra trips. HCMC Line 1 uses Short (6,000/7,000 VND), representative midpoint Medium (12,000/13,000 VND within the official Decision 5327 range), and Full line (19,000/20,000 VND); Hanoi Lines 2A & 3.1 use exact station-pair fares from Decision 3316/3553 Appendix III. Temporary holiday/Tet free-fare days are not auto-deducted (exclude free rides from paid trips). Also excludes mixed 1-day/3-day/weekly pass combinations, Hanoi multimodal metro+bus monthly passes (500,000 VND standard / 250,000 VND priority), and free-fare groups (children under 6, seniors 60+, people with disabilities, and policy beneficiaries).',
    disclaimerHeading: 'Disclaimer & privacy',
    disclaimerBody: 'All calculations run 100% locally in your browser without sending data to any server. By default, the Share button copies only the public app link without your commute days or costs unless you explicitly enable including your scenario. Always verify current fares at hurc.com.vn and hanoimetro.net.vn.',

    summaryTemplate: 'Vietnam Metro Pass ({line}, {dist}, {tier}) · {days} d/wk + {extra} extra ({trips} trips/30d)\nBest option: {winner} ({best}/30d · {perTrip}/trip, saves {savings} vs {next})\nCashless: {cashlessTotal} | Cash: {cashTotal} | Monthly: {monthlyTotal}',
    csvColItem: 'Item',
    csvColValue: 'Value',
    csvColUnit: 'Unit',
    csvRowLowestCost: 'Lowest 30-day cost',
    csvRowSavingsNext: 'Savings vs next best option',
    csvUnitLine: 'line',
    csvUnitDist: 'distance',
    csvUnitTier: 'tier',
    csvUnitDaysWk: 'days/wk',
    csvUnitTrips30d: 'trips/30d',
    csvUnitVnd30d: 'VND/30d',
    csvUnitVndTrip: 'VND/trip',
    csvUnitVndYr: 'VND/12mo',
    csvUnitOption: 'option',

    checkUpdate: 'Check for updates and install',
    checking: 'Checking for updates…',
    latest: 'Already on the latest version.',
    updated: 'Updated. Reopen the app to use the new version.',
    updateFailed: 'Unable to check for updates right now.',
    updates: 'Installed apps only update when you tap “Check for updates and install”.',
    browserUpdates: 'The browser version gets updates when online. Download the HTML file for a fixed offline copy.',
    download: 'Download offline HTML',
    downloadHelp: 'Saves a self-contained HTML file that runs completely offline.',
    fixedVersion: 'This is a fixed offline HTML file. It never updates itself.',
    pastTitle: 'Past versions',
    pastCurrent: 'Current version',
    pastHint: 'Older archived versions are fetched only when opened.',
    openPast: 'Open',
    savePast: 'Save',
    pastAll: 'Show all versions',
    pastLoading: 'Loading version history…',
    pastEmpty: 'No archived versions yet.',
    pastUnavailable: 'Version history is unavailable offline.',
    installApple: 'Open in Safari, tap Share, then choose “Add to Home Screen”.',
    installAndroid: 'Open in Chrome, open the menu, then choose “Install app” or “Add to Home screen”.',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    moreApps: 'More apps by TaiOne ↗',
    moreAppsAria: 'Discover more apps by TaiOne',
    feedback: 'Report a bug / suggestion / idea'
  }
};

function matchLanguage(tag) {
  if (!tag) return null;
  const lower = String(tag).toLowerCase();
  if (lower === 'vi' || lower.startsWith('vi-')) return 'vi';
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list, fallback) {
  const arr = Array.isArray(list) ? list : (list ? [list] : []);
  if (arr.length > 0) {
    return matchLanguage(arr[0]) || 'en';
  }
  return matchLanguage(fallback) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') {
  module.exports = { messages, matchLanguage, detectLanguage };
}
