'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "vn-metro-pass",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "VN",
    "jurisdiction": "VN-SG",
    "taxYear": 2026,
    "effectiveFrom": "2025-08-01",
    "effectiveTo": "2027-06-30",
    "reviewDue": "2027-06-30",
    "authority": "HURC1 TP.HCM (Metro số 1) & Hanoi Metro (Tuyến 2A, 3.1)",
    "officialUrl": "https://hurc.com.vn/",
    "checkedAt": "2027-01-01",
    "timeZone": "Asia/Ho_Chi_Minh",
    "sources": [
      "UBND TP.HCM Quyết định số 5327/QĐ-UBND (21/11/2024, Công báo TP.HCM), thu phí thương mại tuyến Metro số 1 (Bến Thành – Suối Tiên, 14 ga / 19,7 km) từ ngày 2025-01-21 (hurc.com.vn): vé lượt không dùng tiền mặt 6.000–19.000 ₫, tiền mặt 7.000–20.000 ₫ (giảm 1.000 ₫/lượt cho không tiền mặt); vé 1 ngày 40.000 ₫; vé 3 ngày 90.000 ₫; vé tháng phổ thông 300.000 ₫; vé tháng học sinh – sinh viên 150.000 ₫ (giảm 50%).",
      "UBND TP. Hà Nội Quyết định số 3316/QĐ-UBND (27/06/2025) và Quyết định số 3553/QĐ-UBND (30/06/2025), hiệu lực từ ngày 2025-08-01 (hanoimetro.net.vn): điều chỉnh giá vé tuyến 2A (Cát Linh – Hà Đông, 12 ga) và tuyến 3.1 (Nhổn – Cầu Giấy, 8 ga); vé ngày 40.000 ₫; vé tuần 160.000 ₫; vé tháng đơn tuyến phổ thông 280.000 ₫; vé tháng ưu tiên / HS–SV 140.000 ₫.",
      "Giá vé lượt Hà Nội từ 2025-08-01 (Phụ lục III mục 2 QĐ 3316/QĐ-UBND & đính chính QĐ 3553/QĐ-UBND): Tuyến 2A ga 1–2 / 1–7 / 1–12 lần lượt 8.595/9.000 ₫, 13.440/14.000 ₫, 18.625/19.000 ₫; Tuyến 3.1 ga 3–4 / 1–5 / 1–8 lần lượt 8.680/9.000 ₫, 11.485/12.000 ₫, 14.290/15.000 ₫."
    ],
    "exclusions": [
      "So sánh 3 phương án thuần trong chu kỳ 30 ngày: Vé lượt không tiền mặt (thẻ EMV/QR/ứng dụng), Vé lượt tiền mặt và Vé tháng 30 ngày đơn tuyến. Không tính tổ hợp hỗn hợp vé ngày (40.000 ₫), vé 3 ngày TP.HCM (90.000 ₫), vé tuần Hà Nội (160.000 ₫), vé tháng liên thông đa phương thức metro + xe buýt Hà Nội (500.000 ₫ phổ thông / 250.000 ₫ ưu tiên), ngày miễn vé dịp lễ/Tết (không tự trừ lượt miễn phí — người dùng tự loại khỏi số lượt trả tiền) hay đối tượng miễn phí (trẻ em dưới 6 tuổi, người cao tuổi từ 60 tuổi, người khuyết tật, người có công). Tuyến 1 TP.HCM dùng mức Ngắn (6.000/7.000 ₫), Trung bình đại diện giữa khung (12.000/13.000 ₫ trong khung 6.000–19.000 / 7.000–20.000 ₫ theo QĐ 5327) và Toàn tuyến (19.000/20.000 ₫); Tuyến 2A & 3.1 Hà Nội dùng đúng cặp ga Phụ lục III mục 2 QĐ 3316/3553. Cả hai quyết định giá vé không có thời hạn kết thúc luật định; reviewDue 2027-06-30 là mốc rà soát định kỳ."
    ],
    "assumptions": [
      "Mọi số tiền được tính chính xác bằng số nguyên VND (BigInt, moneyDigits = 0, làm tròn HALF_UP / CEIL). Mỗi ngày đi làm hoặc đi học tính 2 lượt (đi và về). Số lượt đi lại định kỳ trong 30 ngày được làm tròn một bước HALF_UP từ (số_ngày_tuần × 2 × 30) / 7 rồi cộng thêm lượt đi thêm trong 30 ngày."
    ]
  },
  "ruleSets": [
    {
      "id": "vn-metro-2025-2026",
      "from": "2025-08-01",
      "toExclusive": "2027-07-01",
      "paramsRef": "vnMetro2026"
    }
  ],
  "format": {
    "currency": "VND",
    "moneyDigits": 0,
    "decimal": ",",
    "group": ".",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "metroLine",
      "type": "enum",
      "options": [
        "hcmc_l1",
        "hn_l2a",
        "hn_l3"
      ],
      "default": "hcmc_l1",
      "privacy": "public",
      "required": true
    },
    {
      "id": "distanceBand",
      "type": "enum",
      "options": [
        "short",
        "medium",
        "full"
      ],
      "default": "medium",
      "privacy": "public",
      "required": true
    },
    {
      "id": "riderTier",
      "type": "enum",
      "options": [
        "standard",
        "student"
      ],
      "default": "standard",
      "privacy": "public",
      "required": true
    },
    {
      "id": "weekdayDays",
      "type": "integer",
      "min": "0",
      "max": "5",
      "default": "5",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "weekendDays",
      "type": "integer",
      "min": "0",
      "max": "2",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraTripsPer30d",
      "type": "integer",
      "min": "0",
      "max": "40",
      "default": "2",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "hcmc-occasional",
      "kind": "synthetic",
      "values": {
        "metroLine": "hcmc_l1",
        "distanceBand": "medium",
        "riderTier": "standard",
        "weekdayDays": "2",
        "weekendDays": "0",
        "extraTripsPer30d": "2"
      }
    },
    {
      "id": "hcmc-fulltime",
      "kind": "synthetic",
      "values": {
        "metroLine": "hcmc_l1",
        "distanceBand": "medium",
        "riderTier": "standard",
        "weekdayDays": "5",
        "weekendDays": "0",
        "extraTripsPer30d": "2"
      }
    },
    {
      "id": "hcmc-student",
      "kind": "synthetic",
      "values": {
        "metroLine": "hcmc_l1",
        "distanceBand": "short",
        "riderTier": "student",
        "weekdayDays": "5",
        "weekendDays": "0",
        "extraTripsPer30d": "2"
      }
    },
    {
      "id": "hanoi-daily",
      "kind": "synthetic",
      "values": {
        "metroLine": "hn_l2a",
        "distanceBand": "medium",
        "riderTier": "standard",
        "weekdayDays": "5",
        "weekendDays": "1",
        "extraTripsPer30d": "0"
      }
    }
  ],
  "params": {
    "vnMetro2026": {
      "maxWeekdayDays": "5",
      "maxWeekendDays": "2",
      "maxExtraTrips": "40",
      "distanceBandCodes": {
        "short": {
          "code": "0"
        },
        "medium": {
          "code": "1"
        },
        "full": {
          "code": "2"
        }
      },
      "riderTierFlags": {
        "standard": {
          "isStudent": "0"
        },
        "student": {
          "isStudent": "1"
        }
      },
      "lineTariffs": {
        "hcmc_l1": {
          "shortCashlessVnd": "6000",
          "shortCashVnd": "7000",
          "mediumCashlessVnd": "12000",
          "mediumCashVnd": "13000",
          "fullCashlessVnd": "19000",
          "fullCashVnd": "20000",
          "monthlyStandardVnd": "300000",
          "monthlyStudentVnd": "150000",
          "dayPassVnd": "40000",
          "multiDayPassVnd": "90000"
        },
        "hn_l2a": {
          "shortCashlessVnd": "8595",
          "shortCashVnd": "9000",
          "mediumCashlessVnd": "13440",
          "mediumCashVnd": "14000",
          "fullCashlessVnd": "18625",
          "fullCashVnd": "19000",
          "monthlyStandardVnd": "280000",
          "monthlyStudentVnd": "140000",
          "dayPassVnd": "40000",
          "multiDayPassVnd": "160000"
        },
        "hn_l3": {
          "shortCashlessVnd": "8680",
          "shortCashVnd": "9000",
          "mediumCashlessVnd": "11485",
          "mediumCashVnd": "12000",
          "fullCashlessVnd": "14290",
          "fullCashVnd": "15000",
          "monthlyStandardVnd": "280000",
          "monthlyStudentVnd": "140000",
          "dayPassVnd": "40000",
          "multiDayPassVnd": "160000"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedWeekdayDays",
      "op": "round.clamp",
      "args": [
        "$in.weekdayDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekdayDays",
      "errorField": "weekdayDays"
    },
    {
      "id": "checkedWeekendDays",
      "op": "round.clamp",
      "args": [
        "$in.weekendDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeekendDays",
      "errorField": "weekendDays"
    },
    {
      "id": "checkedExtraTrips",
      "op": "round.clamp",
      "args": [
        "$in.extraTripsPer30d"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxExtraTrips",
      "errorField": "extraTripsPer30d"
    },
    {
      "id": "distanceBandCode",
      "op": "lookup.exact",
      "args": [
        "$p.distanceBandCodes",
        "$in.distanceBand"
      ],
      "field": "code"
    },
    {
      "id": "isShortBand",
      "op": "logic.eq",
      "args": [
        "$n.distanceBandCode",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isMediumBand",
      "op": "logic.eq",
      "args": [
        "$n.distanceBandCode",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "studentFlag",
      "op": "lookup.exact",
      "args": [
        "$p.riderTierFlags",
        "$in.riderTier"
      ],
      "field": "isStudent"
    },
    {
      "id": "isStudent",
      "op": "logic.eq",
      "args": [
        "$n.studentFlag",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "shortCashlessVnd",
      "op": "lookup.exact",
      "args": [
        "$p.lineTariffs",
        "$in.metroLine"
      ],
      "field": "shortCashlessVnd"
    },
    {
      "id": "mediumCashlessVnd",
      "op": "lookup.exact",
      "args": [
        "$p.lineTariffs",
        "$in.metroLine"
      ],
      "field": "mediumCashlessVnd"
    },
    {
      "id": "fullCashlessVnd",
      "op": "lookup.exact",
      "args": [
        "$p.lineTariffs",
        "$in.metroLine"
      ],
      "field": "fullCashlessVnd"
    },
    {
      "id": "shortCashVnd",
      "op": "lookup.exact",
      "args": [
        "$p.lineTariffs",
        "$in.metroLine"
      ],
      "field": "shortCashVnd"
    },
    {
      "id": "mediumCashVnd",
      "op": "lookup.exact",
      "args": [
        "$p.lineTariffs",
        "$in.metroLine"
      ],
      "field": "mediumCashVnd"
    },
    {
      "id": "fullCashVnd",
      "op": "lookup.exact",
      "args": [
        "$p.lineTariffs",
        "$in.metroLine"
      ],
      "field": "fullCashVnd"
    },
    {
      "id": "monthlyStandardVnd",
      "op": "lookup.exact",
      "args": [
        "$p.lineTariffs",
        "$in.metroLine"
      ],
      "field": "monthlyStandardVnd"
    },
    {
      "id": "monthlyStudentVnd",
      "op": "lookup.exact",
      "args": [
        "$p.lineTariffs",
        "$in.metroLine"
      ],
      "field": "monthlyStudentVnd"
    },
    {
      "id": "dayPassVnd",
      "op": "lookup.exact",
      "args": [
        "$p.lineTariffs",
        "$in.metroLine"
      ],
      "field": "dayPassVnd"
    },
    {
      "id": "multiDayPassVnd",
      "op": "lookup.exact",
      "args": [
        "$p.lineTariffs",
        "$in.metroLine"
      ],
      "field": "multiDayPassVnd"
    },
    {
      "id": "medOrFullCashlessVnd",
      "op": "logic.if",
      "args": [
        "$n.isMediumBand",
        "$n.mediumCashlessVnd",
        "$n.fullCashlessVnd"
      ]
    },
    {
      "id": "singleCashlessVnd",
      "op": "logic.if",
      "args": [
        "$n.isShortBand",
        "$n.shortCashlessVnd",
        "$n.medOrFullCashlessVnd"
      ]
    },
    {
      "id": "medOrFullCashVnd",
      "op": "logic.if",
      "args": [
        "$n.isMediumBand",
        "$n.mediumCashVnd",
        "$n.fullCashVnd"
      ]
    },
    {
      "id": "singleCashVnd",
      "op": "logic.if",
      "args": [
        "$n.isShortBand",
        "$n.shortCashVnd",
        "$n.medOrFullCashVnd"
      ]
    },
    {
      "id": "monthlyPassVnd",
      "op": "logic.if",
      "args": [
        "$n.isStudent",
        "$n.monthlyStudentVnd",
        "$n.monthlyStandardVnd"
      ]
    },
    {
      "id": "weeklyCommuteDays",
      "op": "math.add",
      "args": [
        "$n.checkedWeekdayDays",
        "$n.checkedWeekendDays"
      ]
    },
    {
      "id": "weeklyCommuteTrips",
      "op": "math.mul",
      "args": [
        "$n.weeklyCommuteDays",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "commuteTrips30d",
      "op": "math.mulDivRound",
      "args": [
        "$n.weeklyCommuteTrips",
        {
          "int": "30"
        },
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalTrips30d",
      "op": "math.add",
      "args": [
        "$n.commuteTrips30d",
        "$n.checkedExtraTrips"
      ]
    },
    {
      "id": "cashlessSingleTotalVnd",
      "op": "math.mul",
      "args": [
        "$n.totalTrips30d",
        "$n.singleCashlessVnd"
      ]
    },
    {
      "id": "cashSingleTotalVnd",
      "op": "math.mul",
      "args": [
        "$n.totalTrips30d",
        "$n.singleCashVnd"
      ]
    },
    {
      "id": "monthlyPassTotalVnd",
      "op": "math.add",
      "args": [
        "$n.monthlyPassVnd",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cashlessVsCashSavingsVnd",
      "op": "math.sub",
      "args": [
        "$n.cashSingleTotalVnd",
        "$n.cashlessSingleTotalVnd"
      ]
    },
    {
      "id": "minSingleOptionsVnd",
      "op": "math.min",
      "args": [
        "$n.cashlessSingleTotalVnd",
        "$n.cashSingleTotalVnd"
      ]
    },
    {
      "id": "bestCostVnd",
      "op": "math.min",
      "args": [
        "$n.minSingleOptionsVnd",
        "$n.monthlyPassTotalVnd"
      ]
    },
    {
      "id": "cashlessIsBest",
      "op": "logic.eq",
      "args": [
        "$n.cashlessSingleTotalVnd",
        "$n.bestCostVnd"
      ]
    },
    {
      "id": "cashIsBest",
      "op": "logic.eq",
      "args": [
        "$n.cashSingleTotalVnd",
        "$n.bestCostVnd"
      ]
    },
    {
      "id": "codeCashOrMonthly",
      "op": "logic.if",
      "args": [
        "$n.cashIsBest",
        {
          "int": "1"
        },
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "cheapestOptionCode",
      "op": "logic.if",
      "args": [
        "$n.cashlessIsBest",
        {
          "int": "0"
        },
        "$n.codeCashOrMonthly"
      ]
    },
    {
      "id": "minWithoutCashlessVnd",
      "op": "math.min",
      "args": [
        "$n.cashSingleTotalVnd",
        "$n.monthlyPassTotalVnd"
      ]
    },
    {
      "id": "minWithoutCashVnd",
      "op": "math.min",
      "args": [
        "$n.cashlessSingleTotalVnd",
        "$n.monthlyPassTotalVnd"
      ]
    },
    {
      "id": "secondCashOrMonthlyVnd",
      "op": "logic.if",
      "args": [
        "$n.cashIsBest",
        "$n.minWithoutCashVnd",
        "$n.minSingleOptionsVnd"
      ]
    },
    {
      "id": "secondBestCostVnd",
      "op": "logic.if",
      "args": [
        "$n.cashlessIsBest",
        "$n.minWithoutCashlessVnd",
        "$n.secondCashOrMonthlyVnd"
      ]
    },
    {
      "id": "savingsVsNextBestVnd",
      "op": "math.sub",
      "args": [
        "$n.secondBestCostVnd",
        "$n.bestCostVnd"
      ]
    },
    {
      "id": "savingsVsCashSingleVnd",
      "op": "math.sub",
      "args": [
        "$n.cashSingleTotalVnd",
        "$n.bestCostVnd"
      ]
    },
    {
      "id": "isZeroTrips",
      "op": "logic.eq",
      "args": [
        "$n.totalTrips30d",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeDivTrips",
      "op": "math.max",
      "args": [
        "$n.totalTrips30d",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawCostPerTripVnd",
      "op": "math.mulDivRound",
      "args": [
        "$n.bestCostVnd",
        {
          "int": "1"
        },
        "$n.safeDivTrips"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "costPerTripVnd",
      "op": "logic.if",
      "args": [
        "$n.isZeroTrips",
        {
          "int": "0"
        },
        "$n.rawCostPerTripVnd"
      ]
    },
    {
      "id": "annualBestCostVnd",
      "op": "math.mul",
      "args": [
        "$n.bestCostVnd",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "breakEvenCashlessTrips",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyPassVnd",
        {
          "int": "1"
        },
        "$n.singleCashlessVnd"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "breakEvenCashTrips",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlyPassVnd",
        {
          "int": "1"
        },
        "$n.singleCashVnd"
      ],
      "rounding": "CEIL"
    }
  ],
  "outputs": [
    {
      "id": "singleCashlessVnd",
      "ref": "$n.singleCashlessVnd",
      "type": "money"
    },
    {
      "id": "singleCashVnd",
      "ref": "$n.singleCashVnd",
      "type": "money"
    },
    {
      "id": "monthlyPassVnd",
      "ref": "$n.monthlyPassVnd",
      "type": "money"
    },
    {
      "id": "dayPassVnd",
      "ref": "$n.dayPassVnd",
      "type": "money"
    },
    {
      "id": "multiDayPassVnd",
      "ref": "$n.multiDayPassVnd",
      "type": "money"
    },
    {
      "id": "weeklyCommuteDays",
      "ref": "$n.weeklyCommuteDays",
      "type": "integer"
    },
    {
      "id": "commuteTrips30d",
      "ref": "$n.commuteTrips30d",
      "type": "integer"
    },
    {
      "id": "totalTrips30d",
      "ref": "$n.totalTrips30d",
      "type": "integer"
    },
    {
      "id": "cashlessSingleTotalVnd",
      "ref": "$n.cashlessSingleTotalVnd",
      "type": "money"
    },
    {
      "id": "cashSingleTotalVnd",
      "ref": "$n.cashSingleTotalVnd",
      "type": "money"
    },
    {
      "id": "monthlyPassTotalVnd",
      "ref": "$n.monthlyPassTotalVnd",
      "type": "money"
    },
    {
      "id": "cashlessVsCashSavingsVnd",
      "ref": "$n.cashlessVsCashSavingsVnd",
      "type": "money"
    },
    {
      "id": "cheapestOptionCode",
      "ref": "$n.cheapestOptionCode",
      "type": "integer"
    },
    {
      "id": "bestCostVnd",
      "ref": "$n.bestCostVnd",
      "type": "money"
    },
    {
      "id": "secondBestCostVnd",
      "ref": "$n.secondBestCostVnd",
      "type": "money"
    },
    {
      "id": "savingsVsNextBestVnd",
      "ref": "$n.savingsVsNextBestVnd",
      "type": "money"
    },
    {
      "id": "savingsVsCashSingleVnd",
      "ref": "$n.savingsVsCashSingleVnd",
      "type": "money"
    },
    {
      "id": "costPerTripVnd",
      "ref": "$n.costPerTripVnd",
      "type": "money"
    },
    {
      "id": "annualBestCostVnd",
      "ref": "$n.annualBestCostVnd",
      "type": "money"
    },
    {
      "id": "breakEvenCashlessTrips",
      "ref": "$n.breakEvenCashlessTrips",
      "type": "integer"
    },
    {
      "id": "breakEvenCashTrips",
      "ref": "$n.breakEvenCashTrips",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "bestCostVnd",
          "savingsVsNextBestVnd",
          "costPerTripVnd",
          "breakEvenCashlessTrips"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "VN-METRO-01-HCMC-FULLTIME-MONTHLY-WINS",
      "VN-METRO-02-HCMC-OCCASIONAL-CASHLESS-WINS",
      "VN-METRO-03-HCMC-STUDENT-SHORT-MONTHLY-WINS",
      "VN-METRO-04-HANOI-L2A-DAILY-MONTHLY-WINS",
      "VN-METRO-05-HCMC-FULL-LINE-STANDARD",
      "VN-METRO-06-HANOI-L2A-FULL-STUDENT",
      "VN-METRO-07-HANOI-L3-FULL-STANDARD",
      "VN-METRO-08-HANOI-L3-SHORT-OCCASIONAL",
      "VN-METRO-09-HCMC-MEDIUM-25TRIPS-EXACT-TIE",
      "VN-METRO-10-HCMC-MEDIUM-26TRIPS-MONTHLY-WINS",
      "VN-METRO-11-HCMC-SHORT-STUDENT-25TRIPS-EXACT-TIE",
      "VN-METRO-12-HANOI-L2A-MEDIUM-20TRIPS-CASHLESS-WINS",
      "VN-METRO-13-HANOI-L2A-MEDIUM-21TRIPS-MONTHLY-WINS",
      "VN-METRO-14-HANOI-L3-MEDIUM-STUDENT-13TRIPS",
      "VN-METRO-15-ZERO-TRIPS-BOUNDARY",
      "VN-METRO-16-MAX-BOUNDARY-7DAYS-40EXTRA",
      "VN-METRO-17-HANOI-L3-SHORT-32TRIPS-CASHLESS-WINS"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
