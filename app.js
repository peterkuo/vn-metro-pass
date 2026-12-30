'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const vnCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof VnMetroPassCalc !== 'undefined' ? VnMetroPassCalc : null);

if (!vnCalcMod) {
  throw new Error('VnMetroPassCalc (calc.js) must be loaded before app.js');
}

const {
  isLawReviewDue,
  METRO_LINES,
  DISTANCE_BANDS,
  RIDER_TIERS,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MAX_EXTRA_TRIPS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtVnd,
  parseWholeIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = vnCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  // R266 Guardrail: include traceRuleVal and all derived outputs for atomic retraction on invalid draft.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'bestCostOut',
    'savingsInlineOut',
    'barCashlessVal',
    'barCashVal',
    'barMonthlyVal',
    'tripsOut',
    'tripsSub',
    'costPerTripOut',
    'costPerTripSub',
    'breakEvenOut',
    'breakEvenSub',
    'cashlessSavingsOut',
    'cashlessSavingsSub',
    'tierHint',
    'traceRuleVal'
  ]);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    metroLine: { type: 'enum', options: [...METRO_LINES], default: DEFAULT_STATE.metroLine },
    distanceBand: { type: 'enum', options: [...DISTANCE_BANDS], default: DEFAULT_STATE.distanceBand },
    riderTier: { type: 'enum', options: [...RIDER_TIERS], default: DEFAULT_STATE.riderTier },
    weekdayDays: { type: 'int', min: 0, max: MAX_WEEKDAY_DAYS, default: DEFAULT_STATE.weekdayDays },
    weekendDays: { type: 'int', min: 0, max: MAX_WEEKEND_DAYS, default: DEFAULT_STATE.weekendDays },
    extraTripsPer30d: { type: 'int', min: 0, max: MAX_EXTRA_TRIPS, default: DEFAULT_STATE.extraTripsPer30d }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['hcmcOccasional', 'presetHcmcOccasionalBtn'],
    ['hcmcFulltime', 'presetHcmcFulltimeBtn'],
    ['hcmcStudent', 'presetHcmcStudentBtn'],
    ['hanoiDaily', 'presetHanoiDailyBtn']
  ];

  function detectMatchingPreset(state) {
    for (const [key, preset] of Object.entries(SCENARIO_PRESETS)) {
      if (
        state.metroLine === preset.metroLine &&
        state.distanceBand === preset.distanceBand &&
        state.riderTier === preset.riderTier &&
        state.weekdayDays === preset.weekdayDays &&
        state.weekendDays === preset.weekendDays &&
        state.extraTripsPer30d === preset.extraTripsPer30d
      ) {
        return key;
      }
    }
    return null;
  }

  function lineLabelFor(metroLine, t) {
    if (metroLine === 'hn_l2a') return t.lineHnL2aShort;
    if (metroLine === 'hn_l3') return t.lineHnL3Short;
    return t.lineHcmcL1Short;
  }

  function distLabelFor(distanceBand, t) {
    if (distanceBand === 'short') return t.distShortShort;
    if (distanceBand === 'full') return t.distFullShort;
    return t.distMediumShort;
  }

  function optionNameForCode(code, state, t) {
    if (code === 0) return t.optNameCashless;
    if (code === 1) return t.optNameCash;
    return state.riderTier === 'student' ? t.optNameMonthlyStu : t.optNameMonthlyStd;
  }

  function nextBestNameForResult(res, t) {
    const entries = [
      { code: 0, cost: res.cashlessSingleTotalVnd },
      { code: 1, cost: res.cashSingleTotalVnd },
      { code: 2, cost: res.monthlyPassTotalVnd }
    ].filter(e => e.code !== res.cheapestOptionCode);
    entries.sort((a, b) => a.cost - b.cost || a.code - b.code);
    return optionNameForCode(entries[0].code, res.state, t);
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'vn-metro-pass',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    inputs: [
      {
        id: 'weekdayDaysInput',
        field: 'weekdayDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_WEEKDAY_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'weekdayDaysDown',
        stepUpId: 'weekdayDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKDAY_DAYS
      },
      {
        id: 'weekendDaysInput',
        field: 'weekendDays',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_WEEKEND_DAYS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'weekendDaysDown',
        stepUpId: 'weekendDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKEND_DAYS
      },
      {
        id: 'extraTripsInput',
        field: 'extraTripsPer30d',
        parse: raw => parseWholeIntStrict(raw, { min: 0, max: MAX_EXTRA_TRIPS }),
        formatDisplay: val => String(Math.round(Number(val) || 0)),
        formatFocus: val => String(Math.round(Number(val) || 0)),
        stepDownId: 'extraTripsDown',
        stepUpId: 'extraTripsUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_EXTRA_TRIPS
      }
    ],
    segmented: [
      {
        selector: '[data-metro-line]',
        datasetKey: 'metroLine',
        field: 'metroLine'
      },
      {
        selector: '[data-distance-band]',
        datasetKey: 'distanceBand',
        field: 'distanceBand'
      },
      {
        selector: '[data-rider-tier]',
        datasetKey: 'riderTier',
        field: 'riderTier'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('bestCostOut');
      const tierHint = el('tierHint');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        // Retract all derived outputs + traceRuleVal + dynamic bar labels cleanly (R266).
        for (const id of DERIVED_OUTPUT_IDS) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        const bCashlessLbl = el('barCashlessLabel');
        if (bCashlessLbl) bCashlessLbl.textContent = t.barCashlessLabel;
        const bCashLbl = el('barCashLabel');
        if (bCashLbl) bCashLbl.textContent = t.barCashLabel;
        const bMonthlyLbl = el('barMonthlyLabel');
        if (bMonthlyLbl) bMonthlyLbl.textContent = t.barMonthlyLabel;

        for (const fillId of ['barCashlessFill', 'barCashFill', 'barMonthlyFill']) {
          const f = el(fillId);
          if (f) {
            f.style.width = '0%';
            f.classList.remove('is-winner');
          }
        }
        for (const valId of ['barCashlessVal', 'barCashVal', 'barMonthlyVal']) {
          el(valId)?.classList.remove('accent-text');
        }
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      if (tierHint) {
        const hintTpl = state.metroLine === 'hcmc_l1' ? t.tierHintHcmcFmt : t.tierHintHanoiFmt;
        tierHint.textContent = hintTpl
          .replaceAll('{line}', lineLabelFor(state.metroLine, t))
          .replaceAll('{dist}', distLabelFor(state.distanceBand, t))
          .replaceAll('{cashless}', fmtVnd(res.singleCashlessVnd, lang))
          .replaceAll('{cash}', fmtVnd(res.singleCashVnd, lang))
          .replaceAll('{monthly}', fmtVnd(res.monthlyPassVnd, lang))
          .replaceAll('{dayPass}', fmtVnd(res.dayPassVnd, lang))
          .replaceAll('{multiPass}', fmtVnd(res.multiDayPassVnd, lang));
      }

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const winnerName = optionNameForCode(res.cheapestOptionCode, res.state, t);
      const nextBestName = nextBestNameForResult(res, t);
      heroOut.textContent = `${winnerName} · ${fmtVnd(res.bestCostVnd, lang)}${t.per30dSuffix}`;
      if (res.totalTrips30d === 0) {
        el('savingsInlineOut').textContent = t.subMetricZeroFmt;
      } else {
        el('savingsInlineOut').textContent = (res.savingsVsNextBestVnd > 0 ? t.subMetricSavingsFmt : t.subMetricTieFmt)
          .replaceAll('{savings}', fmtVnd(res.savingsVsNextBestVnd, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{perTrip}', fmtVnd(res.costPerTripVnd, lang))
          .replaceAll('{trips}', String(res.totalTrips30d));
      }

      pill.dataset.status = 'ok';
      pill.textContent = res.savingsVsNextBestVnd > 0
        ? t.statusWinnerSavingsFmt
            .replaceAll('{winner}', winnerName)
            .replaceAll('{savings}', fmtVnd(res.savingsVsNextBestVnd, lang))
        : t.statusWinnerTieFmt.replaceAll('{winner}', winnerName);

      // Dynamic bar labels
      el('barCashlessLabel').textContent = t.barCashlessLabelFmt.replaceAll('{trips}', String(res.totalTrips30d));
      el('barCashLabel').textContent = t.barCashLabelFmt.replaceAll('{trips}', String(res.totalTrips30d));
      el('barMonthlyLabel').textContent = state.riderTier === 'student' ? t.barMonthlyStuLabel : t.barMonthlyStdLabel;

      // 3-way visual 30-day cost bars
      const maxCost = Math.max(
        res.cashlessSingleTotalVnd,
        res.cashSingleTotalVnd,
        res.monthlyPassTotalVnd,
        1
      );
      const calcBarWidth = v => (v > 0 ? Math.min(100, Math.max(4, (v / maxCost) * 100)) : 0);

      const barSpecs = [
        [0, 'barCashlessFill', 'barCashlessVal', res.cashlessSingleTotalVnd],
        [1, 'barCashFill', 'barCashVal', res.cashSingleTotalVnd],
        [2, 'barMonthlyFill', 'barMonthlyVal', res.monthlyPassTotalVnd]
      ];
      for (const [code, fillId, valId, amount] of barSpecs) {
        const isWin = res.cheapestOptionCode === code;
        const fNode = el(fillId);
        const vNode = el(valId);
        fNode.style.width = `${calcBarWidth(amount).toFixed(1)}%`;
        fNode.classList.toggle('is-winner', isWin);
        vNode.textContent = fmtVnd(amount, lang);
        vNode.classList.toggle('accent-text', isWin);
      }

      // 4 KPI cells
      el('tripsOut').textContent = t.kpiTripsFmt.replaceAll('{total}', String(res.totalTrips30d));
      el('tripsSub').textContent = t.kpiTripsSubFmt
        .replaceAll('{days}', String(res.weeklyCommuteDays))
        .replaceAll('{extra}', String(state.extraTripsPer30d));

      el('costPerTripOut').textContent = fmtVnd(res.costPerTripVnd, lang);
      el('costPerTripSub').textContent = t.kpiPerTripSubFmt
        .replaceAll('{annual}', fmtVnd(res.annualBestCostVnd, lang));

      el('breakEvenOut').textContent = t.kpiBreakEvenFmt.replaceAll('{cashless}', String(res.breakEvenCashlessTrips));
      el('breakEvenSub').textContent = t.kpiBreakEvenSubFmt.replaceAll('{cash}', String(res.breakEvenCashTrips));

      const unitDiff = res.singleCashVnd - res.singleCashlessVnd;
      el('cashlessSavingsOut').textContent = fmtVnd(res.cashlessVsCashSavingsVnd, lang);
      el('cashlessSavingsSub').textContent = t.kpiCashlessSavingsSubFmt
        .replaceAll('{unitDiff}', fmtVnd(unitDiff, lang))
        .replaceAll('{dayPass}', fmtVnd(res.dayPassVnd, lang));

      // Contextual insight banner (tie-aware & dynamic runner-up)
      banner.dataset.tone = res.cheapestOptionCode === 2 ? 'ok' : 'info';
      if (res.totalTrips30d === 0) {
        banner.textContent = t.insightZeroTripsFmt
          .replaceAll('{monthly}', fmtVnd(res.monthlyPassTotalVnd, lang))
          .replaceAll('{monthlyName}', optionNameForCode(2, res.state, t));
      } else if (res.savingsVsNextBestVnd === 0) {
        banner.textContent = t.insightExactTieFmt
          .replaceAll('{trips}', String(res.totalTrips30d))
          .replaceAll('{best}', fmtVnd(res.bestCostVnd, lang))
          .replaceAll('{winner}', winnerName)
          .replaceAll('{next}', nextBestName);
      } else if (res.cheapestOptionCode === 0) {
        banner.textContent = t.insightCashlessWinsFmt
          .replaceAll('{trips}', String(res.totalTrips30d))
          .replaceAll('{winner}', winnerName)
          .replaceAll('{cashlessTotal}', fmtVnd(res.cashlessSingleTotalVnd, lang))
          .replaceAll('{savings}', fmtVnd(res.savingsVsNextBestVnd, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtVnd(res.secondBestCostVnd, lang))
          .replaceAll('{beCashless}', String(res.breakEvenCashlessTrips));
      } else if (res.cheapestOptionCode === 1) {
        banner.textContent = t.insightCashWinsFmt
          .replaceAll('{trips}', String(res.totalTrips30d))
          .replaceAll('{winner}', winnerName)
          .replaceAll('{cashTotal}', fmtVnd(res.cashSingleTotalVnd, lang))
          .replaceAll('{savings}', fmtVnd(res.savingsVsNextBestVnd, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtVnd(res.secondBestCostVnd, lang));
      } else {
        banner.textContent = t.insightMonthlyWinsFmt
          .replaceAll('{trips}', String(res.totalTrips30d))
          .replaceAll('{winner}', winnerName)
          .replaceAll('{monthlyTotal}', fmtVnd(res.monthlyPassTotalVnd, lang))
          .replaceAll('{savings}', fmtVnd(res.savingsVsNextBestVnd, lang))
          .replaceAll('{next}', nextBestName)
          .replaceAll('{nextCost}', fmtVnd(res.secondBestCostVnd, lang))
          .replaceAll('{vsCash}', fmtVnd(res.savingsVsCashSingleVnd, lang))
          .replaceAll('{cashTotal}', fmtVnd(res.cashSingleTotalVnd, lang))
          .replaceAll('{perTrip}', fmtVnd(res.costPerTripVnd, lang));
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy (privacy.share: "none")
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const lineLabel = lineLabelFor(state.metroLine, t);
      const distLabel = distLabelFor(state.distanceBand, t);
      const tierLabel = state.riderTier === 'student' ? t.tierStuShort : t.tierStdShort;
      const winnerName = optionNameForCode(res.cheapestOptionCode, state, t);
      const nextBestName = nextBestNameForResult(res, t);
      const summary = t.summaryTemplate
        .replaceAll('{line}', lineLabel)
        .replaceAll('{dist}', distLabel)
        .replaceAll('{tier}', tierLabel)
        .replaceAll('{days}', String(res.weeklyCommuteDays))
        .replaceAll('{extra}', String(state.extraTripsPer30d))
        .replaceAll('{trips}', String(res.totalTrips30d))
        .replaceAll('{winner}', winnerName)
        .replaceAll('{best}', fmtVnd(res.bestCostVnd, lang))
        .replaceAll('{perTrip}', fmtVnd(res.costPerTripVnd, lang))
        .replaceAll('{savings}', fmtVnd(res.savingsVsNextBestVnd, lang))
        .replaceAll('{next}', nextBestName)
        .replaceAll('{cashlessTotal}', fmtVnd(res.cashlessSingleTotalVnd, lang))
        .replaceAll('{cashTotal}', fmtVnd(res.cashSingleTotalVnd, lang))
        .replaceAll('{monthlyTotal}', fmtVnd(res.monthlyPassTotalVnd, lang));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const winnerName = optionNameForCode(res.cheapestOptionCode, state, t);
      const lineLabel = lineLabelFor(state.metroLine, t);
      const distLabel = distLabelFor(state.distanceBand, t);
      const tierLabel = state.riderTier === 'student' ? t.tierStuShort : t.tierStdShort;
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.lineLabel }, { kind: 'text', value: lineLabel }, { kind: 'text', value: t.csvUnitLine }],
        [{ kind: 'text', value: t.distanceLabel }, { kind: 'text', value: distLabel }, { kind: 'text', value: t.csvUnitDist }],
        [{ kind: 'text', value: t.tierLabel }, { kind: 'text', value: tierLabel }, { kind: 'text', value: t.csvUnitTier }],
        [{ kind: 'text', value: t.weekdayDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekdayDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.weekendDaysLabel }, { kind: 'validated-number', minor: BigInt(state.weekendDays), digits: 0 }, { kind: 'text', value: t.csvUnitDaysWk }],
        [{ kind: 'text', value: t.extraTripsLabel }, { kind: 'validated-number', minor: BigInt(state.extraTripsPer30d), digits: 0 }, { kind: 'text', value: t.csvUnitTrips30d }],
        [{ kind: 'text', value: t.kpiTripsLabel }, { kind: 'validated-number', minor: BigInt(res.totalTrips30d), digits: 0 }, { kind: 'text', value: t.csvUnitTrips30d }],
        [{ kind: 'text', value: t.optNameCashless }, { kind: 'validated-number', minor: BigInt(res.cashlessSingleTotalVnd), digits: 0 }, { kind: 'text', value: t.csvUnitVnd30d }],
        [{ kind: 'text', value: t.optNameCash }, { kind: 'validated-number', minor: BigInt(res.cashSingleTotalVnd), digits: 0 }, { kind: 'text', value: t.csvUnitVnd30d }],
        [{ kind: 'text', value: optionNameForCode(2, state, t) }, { kind: 'validated-number', minor: BigInt(res.monthlyPassTotalVnd), digits: 0 }, { kind: 'text', value: t.csvUnitVnd30d }],
        [{ kind: 'text', value: t.heroLabel }, { kind: 'text', value: winnerName }, { kind: 'text', value: t.csvUnitOption }],
        [{ kind: 'text', value: t.csvRowLowestCost }, { kind: 'validated-number', minor: BigInt(res.bestCostVnd), digits: 0 }, { kind: 'text', value: t.csvUnitVnd30d }],
        [{ kind: 'text', value: t.csvRowSavingsNext }, { kind: 'validated-number', minor: BigInt(res.savingsVsNextBestVnd), digits: 0 }, { kind: 'text', value: t.csvUnitVnd30d }],
        [{ kind: 'text', value: t.kpiPerTripLabel }, { kind: 'validated-number', minor: BigInt(res.costPerTripVnd), digits: 0 }, { kind: 'text', value: t.csvUnitVndTrip }],
        [{ kind: 'text', value: t.kpiCashlessSavingsLabel }, { kind: 'validated-number', minor: BigInt(res.cashlessVsCashSavingsVnd), digits: 0 }, { kind: 'text', value: t.csvUnitVnd30d }]
      ];
    }
  });

  // Wire 4 scenario presets via applyMutation so invalid drafts are cleared cleanly
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    const preset = SCENARIO_PRESETS[key];
    btn.onclick = () => {
      workbench.applyMutation({
        patch: { ...preset },
        clearFieldDrafts: ['weekdayDays', 'weekendDays', 'extraTripsPer30d'],
        mergeKey: `preset-${key}`
      });
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = vnCalcMod;
}
})();
