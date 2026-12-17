export type CommuteModeId = "cab" | "auto" | "car" | "bike" | "metro" | "hybrid";
export type TrafficLevelId = "chill" | "rush" | "chaos";

export interface CommuteModeConfig {
  id: CommuteModeId;
  label: string;
  shortLabel: string;
  ratePerKm: number;
  baseFare: number;
  surgeMultiplier: number;
  isMetro?: boolean;
  isHybrid?: boolean;
  metroFlatFare?: number;
  lastMileMins?: number;
  hint: string;
}

export const COMMUTE_MODES: Record<CommuteModeId, CommuteModeConfig> = {
  cab: {
    id: "cab",
    label: "Cab (Uber/Ola)",
    shortLabel: "Cab",
    ratePerKm: 22,
    baseFare: 40,
    surgeMultiplier: 1.18,
    hint: "₹22/km + surge",
  },
  auto: {
    id: "auto",
    label: "Auto / Rapido",
    shortLabel: "Auto",
    ratePerKm: 15,
    baseFare: 25,
    surgeMultiplier: 1.0,
    hint: "₹15/km + ₹25 base",
  },
  car: {
    id: "car",
    label: "Own Car",
    shortLabel: "Car",
    ratePerKm: 12,
    baseFare: 0,
    surgeMultiplier: 1.0,
    hint: "₹12/km fuel+wear",
  },
  bike: {
    id: "bike",
    label: "Bike / Scooty",
    shortLabel: "Bike",
    ratePerKm: 4,
    baseFare: 0,
    surgeMultiplier: 1.0,
    hint: "₹4/km petrol",
  },
  metro: {
    id: "metro",
    label: "Metro + Last-Mile",
    shortLabel: "Metro",
    ratePerKm: 0,
    baseFare: 0,
    surgeMultiplier: 1.0,
    isMetro: true,
    metroFlatFare: 60,
    lastMileMins: 15,
    hint: "₹60/trip + 15m walk",
  },
  hybrid: {
    id: "hybrid",
    label: "Hybrid (Metro + Rain Cab)",
    shortLabel: "Hybrid",
    ratePerKm: 22,
    baseFare: 40,
    surgeMultiplier: 1.18,
    isHybrid: true,
    metroFlatFare: 60,
    lastMileMins: 15,
    hint: "70% Metro + 30% Cab",
  },
};

export interface TrafficLevelConfig {
  id: TrafficLevelId;
  label: string;
  multiplier: number;
  badge: string;
}

export const TRAFFIC_LEVELS: Record<TrafficLevelId, TrafficLevelConfig> = {
  chill: {
    id: "chill",
    label: "Chill (1.2x)",
    multiplier: 1.2,
    badge: "1.2x",
  },
  rush: {
    id: "rush",
    label: "Normal Rush (1.7x)",
    multiplier: 1.7,
    badge: "1.7x",
  },
  chaos: {
    id: "chaos",
    label: "Silk Board (2.4x)",
    multiplier: 2.4,
    badge: "2.4x",
  },
};

export interface FlatInputs {
  name: string;
  rentMonthly: number;
  maintenanceMonthly: number;
  distanceKm: number;
  freeFlowMins: number;
  manualOneWayMins: number | null;
}

export interface FlatMetrics {
  name: string;
  rentMonthly: number;
  maintenanceMonthly: number;
  depositBrokerageMonthly: number;
  distanceKm: number;
  oneWayMins: number;
  roundTripMins: number;
  perTripCost: number;
  commuteCashMonthly: number;
  trueMonthlyCash: number;
  timeCostMonthly: number;
  effectiveTotalMonthly: number;
  monthlyHours: number;
  annualHours: number;
  workWeeksEquivalent: number;
  lifeDaysBurned: number;
}

export type VerdictType =
  | "PAY_EXTRA_RENT"
  | "FALSE_ECONOMY_TRAP"
  | "FARTHER_FLAT_WINS"
  | "DEAD_HEAT";

export interface ComparisonResult {
  flatA: FlatMetrics;
  flatB: FlatMetrics;
  includeTimeCost: boolean;
  includeDepositBrokerage: boolean;
  userHourlyRate: number;
  monthlyCashDiffBMinusA: number;
  monthlyCashSavedByB: number;
  effectiveDiffBMinusA: number;
  extraHoursPerMonthInB: number;
  extraDaysPerYearInB: number;
  hourlySelfWageINR: number | null;
  timeValueLostMonthlyINR: number;
  verdictType: VerdictType;
  verdictStamp: string;
  verdictHeadline: string;
  brutalCallout: string;
  funComparison: string;
}

const WEEKS_PER_MONTH = 4.33;
const WEEKS_PER_YEAR = 50;

export function estimateOneWayMinutes(
  distanceKm: number,
  freeFlowMins: number,
  mode: CommuteModeId,
  traffic: TrafficLevelId
): number {
  const cfg = COMMUTE_MODES[mode];
  const trafficMult = TRAFFIC_LEVELS[traffic].multiplier;

  if (cfg.isMetro) {
    return Math.max(10, Math.round(distanceKm * 2.1 + (cfg.lastMileMins ?? 15)));
  }
  if (cfg.isHybrid) {
    const metroMins = distanceKm * 2.1 + (cfg.lastMileMins ?? 15);
    const cabMins = freeFlowMins * trafficMult;
    return Math.max(10, Math.round(metroMins * 0.7 + cabMins * 0.3));
  }
  const bikeFactor = mode === "bike" ? 0.82 : 1.0;
  return Math.max(6, Math.round(freeFlowMins * trafficMult * bikeFactor));
}

export function computeFlatMetrics(
  flat: FlatInputs,
  mode: CommuteModeId,
  traffic: TrafficLevelId,
  officeDaysPerWeek: number,
  userHourlyRate: number,
  includeDepositBrokerage: boolean,
  includeTimeCost: boolean
): FlatMetrics {
  const cfg = COMMUTE_MODES[mode];

  const oneWayMins =
    flat.manualOneWayMins !== null && flat.manualOneWayMins > 0
      ? Math.round(flat.manualOneWayMins)
      : estimateOneWayMinutes(flat.distanceKm, flat.freeFlowMins, mode, traffic);

  const roundTripMins = oneWayMins * 2;

  let perTripCost: number;
  if (cfg.isMetro) {
    perTripCost = cfg.metroFlatFare ?? 60;
  } else if (cfg.isHybrid) {
    const metroFare = cfg.metroFlatFare ?? 60;
    const cabFare =
      (cfg.baseFare + flat.distanceKm * cfg.ratePerKm) * cfg.surgeMultiplier;
    perTripCost = Math.round(metroFare * 0.7 + cabFare * 0.3);
  } else {
    perTripCost = Math.round(
      (cfg.baseFare + flat.distanceKm * cfg.ratePerKm) * cfg.surgeMultiplier
    );
  }

  const tripsPerMonth = officeDaysPerWeek * 2 * WEEKS_PER_MONTH;
  const tripsPerYear = officeDaysPerWeek * 2 * WEEKS_PER_YEAR;

  const commuteCashMonthly = Math.round(perTripCost * tripsPerMonth);

  // 1 month brokerage amortized over 11-month lease + 6% annual opportunity cost on 6-month deposit
  const depositBrokerageMonthly = includeDepositBrokerage
    ? Math.round(flat.rentMonthly / 11 + (flat.rentMonthly * 6 * 0.06) / 12)
    : 0;

  const trueMonthlyCash = Math.round(
    flat.rentMonthly + flat.maintenanceMonthly + depositBrokerageMonthly + commuteCashMonthly
  );

  const monthlyHours = Number(((oneWayMins * tripsPerMonth) / 60).toFixed(1));
  const annualHours = Number(((oneWayMins * tripsPerYear) / 60).toFixed(1));
  const workWeeksEquivalent = Number((annualHours / 40).toFixed(1));
  const lifeDaysBurned = Number((annualHours / 24).toFixed(1));

  const timeCostMonthly = Math.round(monthlyHours * userHourlyRate);
  const effectiveTotalMonthly =
    trueMonthlyCash + (includeTimeCost ? timeCostMonthly : 0);

  return {
    name: flat.name,
    rentMonthly: flat.rentMonthly,
    maintenanceMonthly: flat.maintenanceMonthly,
    depositBrokerageMonthly,
    distanceKm: Number(flat.distanceKm.toFixed(1)),
    oneWayMins,
    roundTripMins,
    perTripCost,
    commuteCashMonthly,
    trueMonthlyCash,
    timeCostMonthly,
    effectiveTotalMonthly,
    monthlyHours,
    annualHours,
    workWeeksEquivalent,
    lifeDaysBurned,
  };
}

export function compareFlats(
  flatAInput: FlatInputs,
  flatBInput: FlatInputs,
  mode: CommuteModeId,
  traffic: TrafficLevelId,
  officeDaysPerWeek: number,
  monthlyInHandSalary: number,
  includeDepositBrokerage: boolean,
  includeTimeCost: boolean
): ComparisonResult {
  const userHourlyRate = Math.max(100, Math.round(monthlyInHandSalary / 176));

  const flatA = computeFlatMetrics(
    flatAInput,
    mode,
    traffic,
    officeDaysPerWeek,
    userHourlyRate,
    includeDepositBrokerage,
    includeTimeCost
  );
  const flatB = computeFlatMetrics(
    flatBInput,
    mode,
    traffic,
    officeDaysPerWeek,
    userHourlyRate,
    includeDepositBrokerage,
    includeTimeCost
  );

  const monthlyCashDiffBMinusA = flatB.trueMonthlyCash - flatA.trueMonthlyCash;
  const monthlyCashSavedByB = -monthlyCashDiffBMinusA;
  const effectiveDiffBMinusA =
    flatB.effectiveTotalMonthly - flatA.effectiveTotalMonthly;

  const extraHoursPerMonthInB = Number(
    (flatB.monthlyHours - flatA.monthlyHours).toFixed(1)
  );
  const extraDaysPerYearInB = Number(
    (flatB.lifeDaysBurned - flatA.lifeDaysBurned).toFixed(1)
  );

  const timeValueLostMonthlyINR = Math.round(
    Math.max(0, extraHoursPerMonthInB) * userHourlyRate
  );

  let hourlySelfWageINR: number | null = null;
  if (monthlyCashSavedByB > 0 && extraHoursPerMonthInB > 0.2) {
    hourlySelfWageINR = Math.round(monthlyCashSavedByB / extraHoursPerMonthInB);
  }

  let verdictType: VerdictType;
  let verdictStamp: string;
  let verdictHeadline: string;
  let brutalCallout: string;

  const diffForVerdict = includeTimeCost
    ? effectiveDiffBMinusA
    : monthlyCashDiffBMinusA;

  if (Math.abs(diffForVerdict) < 500 && Math.abs(extraHoursPerMonthInB) < 2) {
    verdictType = "DEAD_HEAT";
    verdictStamp = "⚖️ DEAD HEAT";
    verdictHeadline = "Both flats cost nearly the same.";
    brutalCallout = `Net difference is under ₹500/mo and ${Math.abs(extraHoursPerMonthInB)} hrs/mo. Pick whichever society has better sunlight & ventilation.`;
  } else if (monthlyCashDiffBMinusA >= 0 && extraHoursPerMonthInB >= 0) {
    verdictType = "FALSE_ECONOMY_TRAP";
    verdictStamp = "🚨 FALSE ECONOMY TRAP";
    verdictHeadline = `${flatB.name} costs MORE cash AND steals more life.`;
    brutalCallout = `FALSE ECONOMY ALERT: ${flatB.name} looks cheaper on rent, but actually costs ₹${monthlyCashDiffBMinusA.toLocaleString("en-IN")} MORE cash per month once commute & housing overhead are added — AND burns ${extraDaysPerYearInB} extra full days of your year.`;
  } else if (
    (includeTimeCost && effectiveDiffBMinusA > 0 && extraHoursPerMonthInB > 0) ||
    (!includeTimeCost &&
      monthlyCashSavedByB > 0 &&
      extraHoursPerMonthInB > 0 &&
      (hourlySelfWageINR === null || hourlySelfWageINR < userHourlyRate * 0.85))
  ) {
    verdictType = "PAY_EXTRA_RENT";
    verdictStamp = "🏆 PAY THE EXTRA RENT";
    verdictHeadline = `${flatA.name} is objectively the smarter deal.`;
    brutalCallout = `To save ₹${Math.max(0, monthlyCashSavedByB).toLocaleString("en-IN")}/month in cash, ${flatB.name} traps you for ${extraHoursPerMonthInB} extra hours/month — you're effectively paying yourself ₹${(hourlySelfWageINR ?? 0).toLocaleString("en-IN")}/hr to sit in traffic (vs your ₹${userHourlyRate.toLocaleString("en-IN")}/hr worth).`;
  } else {
    verdictType = "FARTHER_FLAT_WINS";
    verdictStamp = "✅ FARTHER FLAT ACTUALLY WINS";
    verdictHeadline = `${flatB.name} wins even after ${includeTimeCost ? "time value" : "commute"}!`;
    brutalCallout =
      monthlyCashSavedByB > 0
        ? `${flatB.name} saves ₹${monthlyCashSavedByB.toLocaleString("en-IN")}/month in net cash (${extraHoursPerMonthInB > 0 ? `effectively ₹${hourlySelfWageINR ?? 0}/hr for the extra ${extraHoursPerMonthInB}h commute` : "with zero extra commute time"}).`
        : `${flatB.name} works out ahead on this route.`;
  }

  const maxDays = Math.max(flatA.lifeDaysBurned, flatB.lifeDaysBurned);
  const goaTrips = Math.max(1, Math.round((maxDays / 3) * 10) / 10);
  const movies = Math.max(10, Math.round((maxDays * 24) / 2.5));
  const funComparison = `That's ${goaTrips} Goa trips or ${movies} Bollywood movies spent staring at brake lights.`;

  return {
    flatA,
    flatB,
    includeTimeCost,
    includeDepositBrokerage,
    userHourlyRate,
    monthlyCashDiffBMinusA,
    monthlyCashSavedByB,
    effectiveDiffBMinusA,
    extraHoursPerMonthInB,
    extraDaysPerYearInB,
    hourlySelfWageINR,
    timeValueLostMonthlyINR,
    verdictType,
    verdictStamp,
    verdictHeadline,
    brutalCallout,
    funComparison,
  };
}
