# LAW-SPEC — `vn-metro-pass` (`Việt Nam` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `vn-metro-pass`
- **Primary Model / Region**: `M01` · `VN` (`timeZone`: `Asia/Ho_Chi_Minh`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
- **R0 Status**: `DRAFT` (Checked At: `2026-12-31`)
- **Rule pin**: VN.HCM.M1 QĐ 5327/QĐ-UBND. VN.HN 2A và 3.1 QĐ 3316/QĐ-UBND, đính chính 3553/QĐ-UBND. So sánh một kỳ vé tháng, đơn vị đồng. Offline evidence SHA-256 (sections 2–3, UTF-8 LF through final content line): `e5379eedafc616af1d039b64445088ef4aa0d54f63d6937ddd30a01c0d8f5369`.
- **Review**: Chờ bảng giá từng cặp ga TP.HCM và đối chiếu độc lập. Không chứng nhận toàn bộ dải giá.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Công báo TP.HCM, quyết định 5327/QĐ-UBND | ban hành 2024-11-21 | `in-force` | https://congbao.hochiminhcity.gov.vn/tin-tuc-tong-hop/uy-ban-nhan-dan-thanh-pho-ho-chi-minh-ban-hanh-quyet-%C4%91inh-so-5327-q%C4%91-ubnd-ve-ban-hanh-gia-ve-dich-vu-van-tai-hanh-khach-hanh-khach-cong-cong-bang-tau-%C4%91ien-tren-tuyen-%C4%91uong-sat-%C4%91o-thi-so-1-ben-thanh-suoi-tien |
| S2 | Ủy ban MTTQ TP.HCM, bảng giá tuyến 1 | giá cơ sở áp dụng sau kỳ miễn phí | `in-force` | https://ubmttq.hochiminhcity.gov.vn/tin-tuc/chitiet/6946/quan-5-tham-quan-trai-nghiem-tuyen-metro-so-1-ben-thanh--suoi-tien |
| S3 | VOV, thông tin công bố của HURC1 | xác nhận giá 2026-02-23 | `in-force` | https://vov.gov.vn/metro-1-tphcm-don-hon-570000-luot-hanh-khach-cao-diem-tet-dtnew-1132274 |
| S4 | Sở GTVT TP.HCM, hướng dẫn 1073, mục đối tượng miễn vé | 2025–2026 | `in-force` | https://file-quan3.hochiminhcity.gov.vn/data/documents/0/2025/02/25/host/1073-hd-sgtvt.pdf#page=4 |
| S5 | UBND Hà Nội, QĐ 3316, phương án mục 3.2.1 | 2025-08-01, đọc cùng S6 | `in-force` | https://storage-vnportal.vnpt.vn/gov-hni/6244/VanBan/2025/6/27/QD-3316-2025.pdf#page=5 |
| S6 | Cổng thông tin Hà Nội, QĐ 3553 sửa Phụ lục III | 2025-08-01 | `in-force` | https://app.thanhuyhanoi.vn/tin-tuc/hanoi-portal/dinh-chinh-mot-so-noi-dung-ve-phuong-an-ve-lien-thong-da-phuong-thuc-cho-he-thong-van-tai-hanh-khach-cong-cong--50022994.html |
| S7 | Hà Nội, hướng dẫn Metro 2A và 3.1 | từ tháng 8 năm 2025, tham khảo 2026 | `in-force` | https://visithanoi.hanoi.gov.vn/hanoi-information/hanoi-metro-urban-railway-guide |
| S8 | UBND Hà Nội, kế hoạch 295/KH-UBND về miễn vé | 2026-07-30 | `in-force` | https://sovhttdl.hanoi.gov.vn/wp-content/uploads/2026/08/ke-hoach-so-295kh-ubnd-ngay-3072026-cua-ubnd-thanh-pho.pdf#page=3 |
| S9 | VOV, phương thức thanh toán theo QĐ 5327 | 2024-11-21, đối chiếu S1–S3 | `in-force` | https://vov.gov.vn/tphcm-chinh-thuc-chot-gia-ve-metro-1-chi-tu-6000-dong-dtnew-1041780 |
| S10 | VOV, bắt đầu thu tiền tuyến 1 | 2025-01-21 | `in-force` | https://vov.gov.vn/metro-1-tphcm-gap-truc-trac-trong-ngay-dau-chinh-thuc-thu-phi-dtnew-1058973 |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds
- S1–S4, S9–S10. TP.HCM, Bến Thành – Suối Tiên. Vé lượt theo chặng, 6.000–19.000 đồng nếu không dùng tiền mặt và 7.000–20.000 đồng tiền mặt. Vé ngày 40.000, ba ngày 90.000, tháng phổ thông 300.000, tháng học sinh sinh viên đủ điều kiện 150.000. Khoảng giá không thay thế bảng giá cho từng cặp ga.
- S5–S7. Hà Nội, 2A và đoạn trên cao Nhổn – Cầu Giấy. Vé ngày 40.000, tuần 160.000, 30 ngày từ lần đầu sử dụng 280.000 phổ thông hoặc 140.000 ưu tiên. Mức công bố tham khảo theo chặng khoảng 8.000–19.000 trên 2A và 9.000–15.000 trên 3.1. Không áp dụng giá tháng cũ trước 01/08/2025.
- Phương án S5 nêu giá mở cửa 8.000 và 850 đồng/km. Với thanh toán điện tử xét quãng đường thực đi. Phương án tiền mặt xét đến cuối tuyến từ nơi lên và làm tròn lên nghìn đồng. Kiểm tra bảng niêm yết đang bán trước khi gán giá cho cặp ga cụ thể.

### 3.2 Formula, Calculation Order & Statutory Rounding
- Trong thời hạn vé P, cộng số tiền thực trả của từng lượt đủ điều kiện. Nếu có d ngày đi khứ hồi bằng một phương thức với giá f cho mỗi lượt và e lượt lẻ cùng giá, tổng = (2d + e) × f. Nếu hai hướng khác giá thì dùng d × (f đi + f về) cộng số tiền các lượt lẻ. Tính riêng cho mỗi phương thức.
- Với e = 0 và f > 0, ngày đầu vé tháng không đắt hơn là ceil(P / (2f)), ngày đầu rẻ hơn hẳn là floor(P / (2f)) + 1. Tiền tiết kiệm so với vé lượt = tổng vé lượt − P. So sánh đồng nguyên trước khi đổi sang phần trăm. Nếu không có lượt trả tiền, không có điểm hòa vốn dương cho vé mất phí.

### 3.3 Eligibility, Exceptions & Exclusions
- Chỉ tính người phải mua vé. S4 nêu các nhóm như trẻ dưới 6 tuổi, người cao tuổi và người khuyết tật có giấy tờ. Không coi một lựa chọn sinh viên là chứng nhận đủ điều kiện.
- S3 ghi nhận miễn phí 29 và mùng 1 Tết 2026 tại TP.HCM. Theo S8, miễn vé đường sắt dịp lễ ở Hà Nội cần quyết định cụ thể. S5 không kéo dài thời hạn vé vì ngày lễ. Loại các lượt miễn phí ra khỏi chi phí vé lẻ. Không tự suy ra miễn vé tàu từ ưu đãi xe buýt.
- Các giá vé lượt dưới đây là giả định kiểm tra nằm trong khoảng công bố, không xác nhận một cặp ga. Không cộng vé liên thông, ưu đãi ngân hàng hay giả định một kỳ bằng tháng dương lịch.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (TP.HCM, không đi)**: 0 lượt → 0 đồng. Mua vé phổ thông 300.000 sẽ tốn thêm 300.000.
2. **Case 2 (TP.HCM, hai cách trả tiền)**: 8 ngày, 16 lượt. 16 × 19.000 = 304.000, 16 × 20.000 = 320.000. Vé 300.000 tiết kiệm 4.000 hoặc 20.000.
3. **Case 3 (TP.HCM, sinh viên)**: 10 ngày × 2 × 7.000 = 140.000. Ngày 11 → 154.000, cao hơn vé 150.000 là 4.000. Nếu giá 6.000 thì 11 ngày chỉ 132.000 và phải đến ngày 13 mới vượt giá vé.
4. **Case 4 (Hà Nội, 2A)**: Vé phổ thông, giả sử 14.000/lượt. 10 × 2 × 14.000 = 280.000, hòa vốn. 11 ngày → 308.000, tiết kiệm 28.000.
5. **Case 5 (Hà Nội, 3.1)**: Ưu tiên, giả sử 10.000/lượt. 6 ngày khứ hồi và 2 lượt lẻ = 14 × 10.000 = 140.000. Thêm 1 lượt → 150.000, cao hơn vé ưu tiên 10.000.

---

## 5. Uncertainties & Open Questions
- **BLOCKED.** Không xác nhận được cặp ga chính thức tương ứng mức giữa của tuyến 1 TP.HCM. S1–S3 và S9 xác nhận khung, không đủ chứng minh hai mức 12.000/13.000 trong descriptor là giá của cùng một hành trình. Không suy ra sai giá từ thiếu chứng cứ.
- Sau kiểm tra DRAFT, đối chiếu descriptor và computeMetroPass với số lượt nhập riêng, không làm tròn lịch tuần. Ca 1–3 khớp: 0, 304.000/320.000 cho 16 lượt, 132.000/154.000 cho 22 lượt sinh viên. Ca 4 khớp tiền mặt 280.000 và 308.000. Không dùng tiền mặt chỉ 268.800 cho 20 lượt. Ca 5 là giả định kiểm tra số học. Mức 10.000 có tại ga 1–3 trong Phụ lục III mục 2.2.b nhưng không chọn riêng được trong ba dải. Với 14 lượt ở dải ngắn, kết quả 121.520/126.000 tương ứng cặp ga 3–4, không phải ca 5.
- Đối chiếu bổ sung trực tiếp S5 Phụ lục III mục 2 sau bước DRAFT: tuyến 2A từ ga 1 đến 2, 7, 12 lần lượt 8.595/9.000, 13.440/14.000, 18.625/19.000. Tuyến 3.1 ga 3–4, 1–5, 1–8 lần lượt 8.680/9.000, 11.485/12.000, 14.290/15.000. Cả sáu cặp giá đều có trong bảng. Mục 3.2.1 của phương án nói tới cuối tuyến cho tiền mặt nhưng bảng đường sắt có giá theo từng cặp ga. Không thay bảng bằng phép ngoại suy.
- Giá ngày, nhiều ngày, tháng khớp nguồn cho ba tuyến. Ứng dụng dùng kỳ 30 ngày, chỉ ước tính hành trình lặp lại, không tự loại ngày miễn vé. Phạm vi đối chiếu chỉ năm 2026, không xác nhận hiệu lực đến tháng 6/2027 của cấu hình.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| 2026-12-31 | Giá tháng Hà Nội | `verified-enacted-in-force` | S5–S7 | Dùng Phụ lục III đã đính chính. |
| 2026-12-31 | Vé tuyến 1 và ngày miễn phí | `verified-enacted-in-force` | S1–S4, S9–S10 | Tách lượt chịu phí và miễn phí. |
| 2026-12-31 | Giá lượt Hà Nội | `verified-enacted-in-force` | S5–S7 | Dùng bảng theo cặp ga Phụ lục III mục 2 cho đường sắt. |
| 2026-12-31 | Chặng giữa TP.HCM | `insufficient-evidence` | S1–S3, S9 | Cần bảng chi tiết từng cặp ga. |

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
