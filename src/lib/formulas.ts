import type {
  CalculationWarning,
  DrillingInputs,
  DrillingResult,
  FormState,
  MillingInputs,
  MillingResult,
  TurningInputs,
  TurningResult,
  UnitSystem,
} from "../types";

const MM_PER_INCH = 25.4;
const FEET_PER_METER = 3.28084;

export const conversions = {
  length(value: number, from: UnitSystem, to: UnitSystem) {
    if (from === to) return value;
    return from === "metric" ? value / MM_PER_INCH : value * MM_PER_INCH;
  },
  speed(value: number, from: UnitSystem, to: UnitSystem) {
    if (from === to) return value;
    return from === "metric" ? value * FEET_PER_METER : value / FEET_PER_METER;
  },
};

export function rpmFromSurfaceSpeed(
  surfaceSpeed: number,
  diameter: number,
  unit: UnitSystem,
): number {
  if (!isPositive(surfaceSpeed) || !isPositive(diameter)) return Number.NaN;
  if (unit === "metric") {
    return (surfaceSpeed * 1000) / (Math.PI * diameter);
  }
  return (surfaceSpeed * 3.82) / diameter;
}

export function surfaceSpeedFromRpm(
  rpm: number,
  diameter: number,
  unit: UnitSystem,
): number {
  if (!isPositive(rpm) || !isPositive(diameter)) return Number.NaN;
  if (unit === "metric") {
    return (rpm * Math.PI * diameter) / 1000;
  }
  return (rpm * diameter) / 3.82;
}

export function millingFeedRate(
  rpm: number,
  flutes: number,
  chipLoad: number,
): number {
  if (!isPositive(rpm) || !isPositive(flutes) || !isPositive(chipLoad)) {
    return Number.NaN;
  }
  return rpm * flutes * chipLoad;
}

export function chipLoadFromFeedRate(
  feedRate: number,
  rpm: number,
  flutes: number,
): number {
  if (!isPositive(feedRate) || !isPositive(rpm) || !isPositive(flutes)) {
    return Number.NaN;
  }
  return feedRate / (rpm * flutes);
}

export function drillingOrTurningFeedRate(
  rpm: number,
  feedPerRev: number,
): number {
  if (!isPositive(rpm) || !isPositive(feedPerRev)) return Number.NaN;
  return rpm * feedPerRev;
}

export function millingMrr(
  radialWidth: number,
  axialDepth: number,
  feedRate: number,
): number {
  if (!isPositive(radialWidth) || !isPositive(axialDepth) || !isPositive(feedRate)) {
    return Number.NaN;
  }
  return radialWidth * axialDepth * feedRate;
}

export function turningMrr(
  surfaceSpeed: number,
  feedPerRev: number,
  depthOfCut: number,
  unit: UnitSystem,
): number {
  if (!isPositive(surfaceSpeed) || !isPositive(feedPerRev) || !isPositive(depthOfCut)) {
    return Number.NaN;
  }
  const linearSurfaceSpeed = unit === "metric" ? surfaceSpeed * 1000 : surfaceSpeed * 12;
  return linearSurfaceSpeed * feedPerRev * depthOfCut;
}

export function drillingCycleTimeMinutes(
  holeDepth: number,
  feedRate: number,
): number {
  if (!isPositive(holeDepth) || !isPositive(feedRate)) return Number.NaN;
  return holeDepth / feedRate;
}

export function calculateMilling(
  inputs: MillingInputs,
  unit: UnitSystem,
): MillingResult {
  const rpm = rpmFromSurfaceSpeed(inputs.surfaceSpeed, inputs.cutterDiameter, unit);
  const feedRate = millingFeedRate(rpm, inputs.flutes, inputs.chipLoad);
  const mrr = millingMrr(inputs.radialWidth, inputs.axialDepth, feedRate);
  const engagementRatio =
    safeRatio(inputs.radialWidth, inputs.cutterDiameter) +
    safeRatio(inputs.axialDepth, inputs.cutterDiameter);

  const warnings = baseWarnings(
    [
      inputs.cutterDiameter,
      inputs.flutes,
      inputs.surfaceSpeed,
      inputs.chipLoad,
      inputs.axialDepth,
      inputs.radialWidth,
    ],
    rpm,
    feedRate,
    unit,
  );

  const radialRatio = safeRatio(inputs.radialWidth, inputs.cutterDiameter);
  const axialRatio = safeRatio(inputs.axialDepth, inputs.cutterDiameter);
  if (radialRatio >= 0.7) warnings.push({ code: "millingWideCut", level: "warning" });
  if (radialRatio >= 0.6 && axialRatio >= 0.75) {
    warnings.push({ code: "millingAggressive", level: "warning" });
  }

  return {
    rpm,
    feedRate,
    feedPerTooth: inputs.chipLoad,
    mrr,
    loadIndex: engagementRatio,
    warnings: uniqueWarnings(warnings),
  };
}

export function calculateDrilling(
  inputs: DrillingInputs,
  unit: UnitSystem,
): DrillingResult {
  const rpm = rpmFromSurfaceSpeed(inputs.surfaceSpeed, inputs.drillDiameter, unit);
  const feedRate = drillingOrTurningFeedRate(rpm, inputs.feedPerRev);
  const cycleTimeMinutes = drillingCycleTimeMinutes(inputs.holeDepth, feedRate);
  const depthRatio = safeRatio(inputs.holeDepth, inputs.drillDiameter);

  const warnings = baseWarnings(
    [inputs.drillDiameter, inputs.surfaceSpeed, inputs.feedPerRev, inputs.holeDepth],
    rpm,
    feedRate,
    unit,
  );

  if (depthRatio >= 8) warnings.push({ code: "drillingDeep", level: "danger" });
  else if (depthRatio >= 4) warnings.push({ code: "drillingPeck", level: "warning" });

  return {
    rpm,
    feedRate,
    cycleTimeMinutes,
    depthRatio,
    warnings: uniqueWarnings(warnings),
  };
}

export function calculateTurning(
  inputs: TurningInputs,
  unit: UnitSystem,
): TurningResult {
  const rpm = rpmFromSurfaceSpeed(inputs.surfaceSpeed, inputs.workDiameter, unit);
  const feedRate = drillingOrTurningFeedRate(rpm, inputs.feedPerRev);
  const mrr = turningMrr(
    inputs.surfaceSpeed,
    inputs.feedPerRev,
    inputs.depthOfCut,
    unit,
  );

  const warnings = baseWarnings(
    [inputs.workDiameter, inputs.surfaceSpeed, inputs.feedPerRev, inputs.depthOfCut],
    rpm,
    feedRate,
    unit,
  );

  const heavyDepth = unit === "metric" ? inputs.depthOfCut >= 3 : inputs.depthOfCut >= 0.12;
  const heavyFeed = unit === "metric" ? inputs.feedPerRev >= 0.35 : inputs.feedPerRev >= 0.014;
  if (heavyDepth && heavyFeed) {
    warnings.push({ code: "turningAggressive", level: "warning" });
  }

  return {
    rpm,
    feedRate,
    mrr,
    warnings: uniqueWarnings(warnings),
  };
}

export function convertForms(
  forms: FormState,
  from: UnitSystem,
  to: UnitSystem,
): FormState {
  if (from === to) return forms;
  return {
    milling: {
      ...forms.milling,
      cutterDiameter: roundForInput(conversions.length(forms.milling.cutterDiameter, from, to)),
      surfaceSpeed: roundForInput(conversions.speed(forms.milling.surfaceSpeed, from, to)),
      chipLoad: roundForInput(conversions.length(forms.milling.chipLoad, from, to), 5),
      axialDepth: roundForInput(conversions.length(forms.milling.axialDepth, from, to)),
      radialWidth: roundForInput(conversions.length(forms.milling.radialWidth, from, to)),
    },
    drilling: {
      ...forms.drilling,
      drillDiameter: roundForInput(conversions.length(forms.drilling.drillDiameter, from, to)),
      surfaceSpeed: roundForInput(conversions.speed(forms.drilling.surfaceSpeed, from, to)),
      feedPerRev: roundForInput(conversions.length(forms.drilling.feedPerRev, from, to), 5),
      holeDepth: roundForInput(conversions.length(forms.drilling.holeDepth, from, to)),
    },
    turning: {
      ...forms.turning,
      workDiameter: roundForInput(conversions.length(forms.turning.workDiameter, from, to)),
      surfaceSpeed: roundForInput(conversions.speed(forms.turning.surfaceSpeed, from, to)),
      feedPerRev: roundForInput(conversions.length(forms.turning.feedPerRev, from, to), 5),
      depthOfCut: roundForInput(conversions.length(forms.turning.depthOfCut, from, to)),
    },
  };
}

function baseWarnings(
  requiredValues: number[],
  rpm: number,
  feedRate: number,
  unit: UnitSystem,
): CalculationWarning[] {
  const warnings: CalculationWarning[] = [];
  if (requiredValues.some((value) => !isPositive(value))) {
    warnings.push({ code: "missingInput", level: "danger" });
    return warnings;
  }

  if (rpm >= 30000) warnings.push({ code: "veryHighRpm", level: "danger" });
  else if (rpm >= 18000) warnings.push({ code: "highRpm", level: "warning" });

  const highFeed = unit === "metric" ? feedRate >= 5000 : feedRate >= 200;
  if (highFeed) warnings.push({ code: "highFeed", level: "warning" });

  return warnings;
}

function uniqueWarnings(warnings: CalculationWarning[]) {
  const seen = new Set<string>();
  return warnings.filter((warning) => {
    if (seen.has(warning.code)) return false;
    seen.add(warning.code);
    return true;
  });
}

function safeRatio(numerator: number, denominator: number) {
  if (!isPositive(numerator) || !isPositive(denominator)) return Number.NaN;
  return numerator / denominator;
}

function isPositive(value: number) {
  return Number.isFinite(value) && value > 0;
}

function roundForInput(value: number, decimals = 3) {
  if (!Number.isFinite(value)) return 0;
  return Number(value.toFixed(decimals));
}
