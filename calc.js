'use strict';

// Single-source-of-truth adapter delegating all Vietnam 2025-2026 HCMC Metro Line 1
// (HURC1, Decision 5327/QD-UBND) & Hanoi Metro Line 2A/3.1 (Decisions 3316 & 3553/QD-UBND)
// exact integer VND (moneyDigits = 0) BigInt calculations to calculator-kit + descriptor.
const VnMetroPassCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const VN_PARAMS = DESCRIPTOR.params.vnMetro2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[0];

const LAW_META = Object.freeze({
  region: 'VN',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const METRO_LINES = Object.freeze(['hcmc_l1', 'hn_l2a', 'hn_l3']);
const DISTANCE_BANDS = Object.freeze(['short', 'medium', 'full']);
const RIDER_TIERS = Object.freeze(['standard', 'student']);
const MAX_WEEKDAY_DAYS = Number(VN_PARAMS.maxWeekdayDays);
const MAX_WEEKEND_DAYS = Number(VN_PARAMS.maxWeekendDays);
const MAX_EXTRA_TRIPS = Number(VN_PARAMS.maxExtraTrips);

const LINE_TARIFFS = Object.freeze(
  Object.fromEntries(
    Object.entries(VN_PARAMS.lineTariffs).map(([k, v]) => [
      k,
      Object.freeze({
        shortCashlessVnd: Number(v.shortCashlessVnd),
        shortCashVnd: Number(v.shortCashVnd),
        mediumCashlessVnd: Number(v.mediumCashlessVnd),
        mediumCashVnd: Number(v.mediumCashVnd),
        fullCashlessVnd: Number(v.fullCashlessVnd),
        fullCashVnd: Number(v.fullCashVnd),
        monthlyStandardVnd: Number(v.monthlyStandardVnd),
        monthlyStudentVnd: Number(v.monthlyStudentVnd),
        dayPassVnd: Number(v.dayPassVnd),
        multiDayPassVnd: Number(v.multiDayPassVnd)
      })
    ])
  )
);

const DEFAULT_STATE = Object.freeze({
  metroLine: 'hcmc_l1',
  distanceBand: 'medium',
  riderTier: 'standard',
  weekdayDays: 5,
  weekendDays: 0,
  extraTripsPer30d: 2
});

const SCENARIO_PRESETS = Object.freeze({
  hcmcOccasional: Object.freeze({ metroLine: 'hcmc_l1', distanceBand: 'medium', riderTier: 'standard', weekdayDays: 2, weekendDays: 0, extraTripsPer30d: 2 }),
  hcmcFulltime: Object.freeze({ metroLine: 'hcmc_l1', distanceBand: 'medium', riderTier: 'standard', weekdayDays: 5, weekendDays: 0, extraTripsPer30d: 2 }),
  hcmcStudent: Object.freeze({ metroLine: 'hcmc_l1', distanceBand: 'short', riderTier: 'student', weekdayDays: 5, weekendDays: 0, extraTripsPer30d: 2 }),
  hanoiDaily: Object.freeze({ metroLine: 'hn_l2a', distanceBand: 'medium', riderTier: 'standard', weekdayDays: 5, weekendDays: 1, extraTripsPer30d: 0 })
});

// Exact integer-VND formatter (sign-after-rounding: -0.4 -> "0 ₫", -1 -> "−1 ₫").
function fmtVnd(amount, lang = 'vi') {
  const num = Number(amount) || 0;
  const roundedMag = Math.round(Math.abs(num));
  const neg = num < 0 && roundedMag > 0 ? '−' : '';
  const intStr = new Intl.NumberFormat(lang === 'vi' ? 'vi-VN' : 'en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(roundedMag);
  if (lang === 'vi') {
    return `${neg}${intStr}\u00A0₫`;
  }
  return `${neg}VND\u00A0${intStr}`;
}

function fmtSignedVnd(amount, lang = 'vi') {
  const num = Number(amount) || 0;
  const roundedMag = Math.round(Math.abs(num));
  const sign = roundedMag === 0 ? '' : (num > 0 ? '+' : '−');
  const intStr = new Intl.NumberFormat(lang === 'vi' ? 'vi-VN' : 'en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(roundedMag);
  if (lang === 'vi') {
    return `${sign}${intStr}\u00A0₫`;
  }
  return `${sign}VND\u00A0${intStr}`;
}

// Strict whole-integer parser for days/trips: rejects empty, negatives, decimals, grouping, or out-of-range.
function parseWholeIntStrict(raw, { min = 0, max = 100 } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') || trimmed.includes('.') || /\s/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'fractional-or-grouped', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: ',',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const metroLine = METRO_LINES.includes(obj.metroLine) ? obj.metroLine : DEFAULT_STATE.metroLine;
  const distanceBand = DISTANCE_BANDS.includes(obj.distanceBand) ? obj.distanceBand : DEFAULT_STATE.distanceBand;
  const riderTier = RIDER_TIERS.includes(obj.riderTier) ? obj.riderTier : DEFAULT_STATE.riderTier;
  const weekdayDays = clampInt(obj.weekdayDays, 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
  const weekendDays = clampInt(obj.weekendDays, 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
  const extraTripsPer30d = clampInt(obj.extraTripsPer30d, 0, MAX_EXTRA_TRIPS, DEFAULT_STATE.extraTripsPer30d);
  return { metroLine, distanceBand, riderTier, weekdayDays, weekendDays, extraTripsPer30d };
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    ln: s.metroLine,
    db: s.distanceBand,
    rt: s.riderTier,
    wd: String(s.weekdayDays),
    we: String(s.weekendDays),
    ex: String(s.extraTripsPer30d)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('ln') && !p.has('db') && !p.has('rt') && !p.has('wd')) return null;

    const ln = p.get('ln') ?? DEFAULT_STATE.metroLine;
    const db = p.get('db') ?? DEFAULT_STATE.distanceBand;
    const rt = p.get('rt') ?? DEFAULT_STATE.riderTier;
    if (!METRO_LINES.includes(ln) || !DISTANCE_BANDS.includes(db) || !RIDER_TIERS.includes(rt)) return null;

    const parseBounded = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const wd = parseBounded('wd', 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
    const we = parseBounded('we', 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
    const ex = parseBounded('ex', 0, MAX_EXTRA_TRIPS, DEFAULT_STATE.extraTripsPer30d);
    if ([wd, we, ex].some(x => x === null)) return null;

    return normalizeStateRuntime({ metroLine: ln, distanceBand: db, riderTier: rt, weekdayDays: wd, weekendDays: we, extraTripsPer30d: ex });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  { stateKey: 'weekdayDays', domId: 'weekdayDaysInput', min: 0, max: MAX_WEEKDAY_DAYS },
  { stateKey: 'weekendDays', domId: 'weekendDaysInput', min: 0, max: MAX_WEEKEND_DAYS },
  { stateKey: 'extraTripsPer30d', domId: 'extraTripsInput', min: 0, max: MAX_EXTRA_TRIPS }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    singleCashlessVnd: intOut('singleCashlessVnd'),
    singleCashVnd: intOut('singleCashVnd'),
    monthlyPassVnd: intOut('monthlyPassVnd'),
    dayPassVnd: intOut('dayPassVnd'),
    multiDayPassVnd: intOut('multiDayPassVnd'),
    weeklyCommuteDays: intOut('weeklyCommuteDays'),
    commuteTrips30d: intOut('commuteTrips30d'),
    totalTrips30d: intOut('totalTrips30d'),
    cashlessSingleTotalVnd: intOut('cashlessSingleTotalVnd'),
    cashSingleTotalVnd: intOut('cashSingleTotalVnd'),
    monthlyPassTotalVnd: intOut('monthlyPassTotalVnd'),
    cashlessVsCashSavingsVnd: intOut('cashlessVsCashSavingsVnd'),
    cheapestOptionCode: intOut('cheapestOptionCode'),
    bestCostVnd: intOut('bestCostVnd'),
    secondBestCostVnd: intOut('secondBestCostVnd'),
    savingsVsNextBestVnd: intOut('savingsVsNextBestVnd'),
    savingsVsCashSingleVnd: intOut('savingsVsCashSingleVnd'),
    costPerTripVnd: intOut('costPerTripVnd'),
    annualBestCostVnd: intOut('annualBestCostVnd'),
    breakEvenCashlessTrips: intOut('breakEvenCashlessTrips'),
    breakEvenCashTrips: intOut('breakEvenCashTrips')
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const cleanRuntime = normalizeStateRuntime(state);

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = parseWholeIntStrict(rawDraft, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: 'int',
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    metroLine: cleanRuntime.metroLine,
    distanceBand: cleanRuntime.distanceBand,
    riderTier: cleanRuntime.riderTier,
    weekdayDays: String(cleanRuntime.weekdayDays),
    weekendDays: String(cleanRuntime.weekendDays),
    extraTripsPer30d: String(cleanRuntime.extraTripsPer30d)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computeMetroPass(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const metroLine = src.metroLine !== undefined ? src.metroLine : DEFAULT_STATE.metroLine;
  const distanceBand = src.distanceBand !== undefined ? src.distanceBand : DEFAULT_STATE.distanceBand;
  const riderTier = src.riderTier !== undefined ? src.riderTier : DEFAULT_STATE.riderTier;
  if (!METRO_LINES.includes(metroLine)) {
    return { ok: false, status: 'invalid', errorField: 'metroLine', actionsAllowed: false, snapshot: null };
  }
  if (!DISTANCE_BANDS.includes(distanceBand)) {
    return { ok: false, status: 'invalid', errorField: 'distanceBand', actionsAllowed: false, snapshot: null };
  }
  if (!RIDER_TIERS.includes(riderTier)) {
    return { ok: false, status: 'invalid', errorField: 'riderTier', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = { ...DEFAULT_STATE, metroLine, distanceBand, riderTier };
  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const rawVal = src[fSpec.stateKey];
    if (rawVal === undefined) continue;
    if (typeof rawVal === 'string') {
      const parsed = parseWholeIntStrict(rawVal, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return { ok: false, status: parsed.status, errorField: fSpec.stateKey, reason: parsed.reason, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
        return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = rawVal;
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  METRO_LINES,
  DISTANCE_BANDS,
  RIDER_TIERS,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MAX_EXTRA_TRIPS,
  LINE_TARIFFS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtVnd,
  fmtSignedVnd,
  parseWholeIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeMetroPass
});
})();

if (typeof module !== 'undefined') {
  module.exports = VnMetroPassCalc;
}
