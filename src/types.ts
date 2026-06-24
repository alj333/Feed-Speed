export type Locale = "en" | "th";
export type UnitSystem = "metric" | "imperial";
export type Mode = "milling" | "drilling" | "turning";
export type ToolMaterialId = "hss" | "carbide" | "coatedCarbide";
export type WorkMaterialId =
  | "aluminum"
  | "mildSteel"
  | "stainlessSteel"
  | "brass"
  | "castIron"
  | "plastic"
  | "woodComposite";

export type WarningLevel = "info" | "warning" | "danger";

export type WarningCode =
  | "missingInput"
  | "highRpm"
  | "veryHighRpm"
  | "highFeed"
  | "millingAggressive"
  | "millingWideCut"
  | "drillingPeck"
  | "drillingDeep"
  | "turningAggressive";

export interface CalculationWarning {
  code: WarningCode;
  level: WarningLevel;
}

export interface BaseInputs {
  workMaterial: WorkMaterialId;
  toolMaterial: ToolMaterialId;
}

export interface MillingInputs extends BaseInputs {
  cutterDiameter: number;
  flutes: number;
  surfaceSpeed: number;
  chipLoad: number;
  axialDepth: number;
  radialWidth: number;
}

export interface DrillingInputs extends BaseInputs {
  drillDiameter: number;
  surfaceSpeed: number;
  feedPerRev: number;
  holeDepth: number;
}

export interface TurningInputs extends BaseInputs {
  workDiameter: number;
  surfaceSpeed: number;
  feedPerRev: number;
  depthOfCut: number;
}

export interface FormState {
  milling: MillingInputs;
  drilling: DrillingInputs;
  turning: TurningInputs;
}

export interface CalculationResult {
  warnings: CalculationWarning[];
}

export interface MillingResult extends CalculationResult {
  rpm: number;
  feedRate: number;
  feedPerTooth: number;
  mrr: number;
  loadIndex: number;
}

export interface DrillingResult extends CalculationResult {
  rpm: number;
  feedRate: number;
  cycleTimeMinutes: number;
  depthRatio: number;
}

export interface TurningResult extends CalculationResult {
  rpm: number;
  feedRate: number;
  mrr: number;
}

export interface RecentCalculation {
  id: string;
  savedAt: string;
  mode: Mode;
  unit: UnitSystem;
  inputs: MillingInputs | DrillingInputs | TurningInputs;
  summary: {
    primary: string;
    secondary: string;
    detail: string;
  };
}
