# `vn-metro-pass` — Agent Instructions

- 專案類型：`(A)` 類硬法規地區限定試算器（`data-region="VN"`、`VN-SG`、`Asia/Ho_Chi_Minh`、ISO 4217 `VND` `moneyDigits: 0`、`[vi, en]` 雙語 UI ＋ 18 語 `tools/directory-names.json`）。
- 單一真相來源：`tools/calculator-kit/descriptor.json` 經 `upgrade-fleet.mjs` 編譯至 `calc-descriptor.js`，所有金額與門檻運算由 `calc.js` 委派至 `calculator-kit` 整數 `BigInt` 引擎執行。
- 法規依據：
  - TP.HCM Metro số 1（HURC1 `https://hurc.com.vn/`）：UBND TP.HCM Quyết định 5327/QĐ-UBND（21/11/2024），2025-01-21 起商業收費。
  - Hà Nội Metro Tuyến 2A & 3.1（Hanoi Metro `https://hanoimetro.net.vn/`）：UBND TP. Hà Nội Quyết định 3316/QĐ-UBND（27/06/2025）& 3553/QĐ-UBND（30/06/2025），2025-08-01 起生效。
- R266 必守防線：
  - `DERIVED_OUTPUT_IDS` 包含 `traceRuleVal` 與全部衍生輸出；無效草稿同步撤回所有讀數與動態橫條標籤。
  - `weekdayDays (0..5)` ＋ `weekendDays (0..2)` 嚴格上限 7 天；單步 30 天四捨五入 `HALF_UP(weeklyDays * 2 * 30 / 7) + extraTripsPer30d`。
  - 預設拒絕分享私密數據（`privacy.share: "none"` ＋ 顯式勾選 `#shareIncludeScenarioBtn`）。
- 編輯後必跑：`upgrade-fleet.mjs --apps vn-metro-pass --rebuild-offline --verify --smoke`、`node --test tools/verify.mjs`、`test-profile.mjs . --require-confirmed`。
