# Vietnam Metro Pass Calculator (`vn-metro-pass`)

> **v001 · Beta** · `(A)`-class region-specific calculator (`data-region="VN"`, `VN-SG`, `Asia/Ho_Chi_Minh`, `VND`, `[vi, en]` UI + 18-language `tools/directory-names.json`)

Compares **30-Day Monthly Pass** vs **Cashless Single Tickets (EMV/QR/App)** vs **Cash Single Tickets** for **Ho Chi Minh City Metro Line 1 (Bến Thành – Suối Tiên)** and **Hanoi Metro Line 2A (Cát Linh – Hà Đông) & Line 3.1 (Nhổn – Cầu Giấy)** using exact integer VND (`BigInt`, `moneyDigits: 0`) arithmetic 100% locally in the browser.

## Official 2025–2026 Tariff Sources

- **HCMC Metro Line 1 (HURC1, `https://hurc.com.vn/`)** — Quyết định số **5327/QĐ-UBND** (21/11/2024), commercial fares effective **2025-01-21**:
  - Single ticket (14 stations / 19.7 km): Cashless **6,000–19,000 VND** vs Cash **7,000–20,000 VND** (1,000 VND cashless discount).
  - 1-Day Pass **40,000 VND**, 3-Day Pass **90,000 VND**.
  - 30-Day Monthly Pass: Standard **300,000 VND**, Student (`Học sinh – Sinh viên`, −50%) **150,000 VND**.
- **Hanoi Metro Lines 2A & 3.1 (Hanoi Metro, `https://hanoimetro.net.vn/`)** — Quyết định số **3316/QĐ-UBND** (27/06/2025) & **3553/QĐ-UBND** (30/06/2025), revised fares effective **2025-08-01**:
  - Line 2A (Cát Linh – Hà Đông, 12 stations): Cash **9,000–19,000 VND** / Cashless **8,595–18,625 VND** (Medium stations 1–7: `13,440 / 14,000 VND`).
  - Line 3.1 (Nhổn – Cầu Giấy, 8 stations): Cash **9,000–15,000 VND** / Cashless **8,680–14,290 VND** (Short Phú Diễn–Cầu Diễn min `8,680 / 9,000 VND`, Medium stations 1–5: `11,485 / 12,000 VND`).
  - 1-Day Pass **40,000 VND**, Weekly Pass **160,000 VND**.
  - Single-line 30-Day Monthly Pass: Standard **280,000 VND**, Priority / Student (−50%) **140,000 VND**.

## Verification

```powershell
node --test tools/verify.mjs
node ../webapp-kit/tools/test-profile.mjs . --require-confirmed
node ../webapp-kit/tools/upgrade-fleet.mjs --apps vn-metro-pass --rebuild-offline --verify --smoke
```

MIT License · © 2026 TaiOne
