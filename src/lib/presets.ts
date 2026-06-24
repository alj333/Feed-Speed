import type {
  Locale,
  ToolMaterialId,
  UnitSystem,
  WorkMaterialId,
} from "../types";
import { conversions } from "./formulas";

interface Labelled {
  id: string;
  labels: Record<Locale, string>;
}

export interface ToolMaterialPreset extends Labelled {
  id: ToolMaterialId;
  speedMultiplier: number;
  chipMultiplier: number;
}

export interface WorkMaterialPreset extends Labelled {
  id: WorkMaterialId;
  baseSurfaceSpeedMMin: number;
  millingChipLoadMm: number;
  drillingFeedPerRevMm: number;
  turningFeedPerRevMm: number;
}

export const toolMaterials: ToolMaterialPreset[] = [
  {
    id: "hss",
    labels: { en: "HSS", th: "HSS" },
    speedMultiplier: 1,
    chipMultiplier: 1,
  },
  {
    id: "carbide",
    labels: { en: "Carbide", th: "คาร์ไบด์" },
    speedMultiplier: 2.4,
    chipMultiplier: 1.12,
  },
  {
    id: "coatedCarbide",
    labels: { en: "Coated carbide", th: "คาร์ไบด์เคลือบ" },
    speedMultiplier: 2.8,
    chipMultiplier: 1.18,
  },
];

export const workMaterials: WorkMaterialPreset[] = [
  {
    id: "aluminum",
    labels: { en: "Aluminum", th: "อะลูมิเนียม" },
    baseSurfaceSpeedMMin: 120,
    millingChipLoadMm: 0.04,
    drillingFeedPerRevMm: 0.12,
    turningFeedPerRevMm: 0.18,
  },
  {
    id: "mildSteel",
    labels: { en: "Mild steel", th: "เหล็กเหนียว" },
    baseSurfaceSpeedMMin: 35,
    millingChipLoadMm: 0.025,
    drillingFeedPerRevMm: 0.09,
    turningFeedPerRevMm: 0.16,
  },
  {
    id: "stainlessSteel",
    labels: { en: "Stainless steel", th: "สแตนเลส" },
    baseSurfaceSpeedMMin: 25,
    millingChipLoadMm: 0.018,
    drillingFeedPerRevMm: 0.06,
    turningFeedPerRevMm: 0.12,
  },
  {
    id: "brass",
    labels: { en: "Brass", th: "ทองเหลือง" },
    baseSurfaceSpeedMMin: 90,
    millingChipLoadMm: 0.035,
    drillingFeedPerRevMm: 0.11,
    turningFeedPerRevMm: 0.16,
  },
  {
    id: "castIron",
    labels: { en: "Cast iron", th: "เหล็กหล่อ" },
    baseSurfaceSpeedMMin: 45,
    millingChipLoadMm: 0.025,
    drillingFeedPerRevMm: 0.1,
    turningFeedPerRevMm: 0.15,
  },
  {
    id: "plastic",
    labels: { en: "Plastic", th: "พลาสติก" },
    baseSurfaceSpeedMMin: 150,
    millingChipLoadMm: 0.06,
    drillingFeedPerRevMm: 0.18,
    turningFeedPerRevMm: 0.2,
  },
  {
    id: "woodComposite",
    labels: { en: "Wood / composite", th: "ไม้ / คอมโพสิต" },
    baseSurfaceSpeedMMin: 240,
    millingChipLoadMm: 0.08,
    drillingFeedPerRevMm: 0.25,
    turningFeedPerRevMm: 0.3,
  },
];

export function getGuidance(
  workMaterialId: WorkMaterialId,
  toolMaterialId: ToolMaterialId,
  unit: UnitSystem,
) {
  const workMaterial = workMaterials.find((item) => item.id === workMaterialId) ?? workMaterials[0];
  const toolMaterial = toolMaterials.find((item) => item.id === toolMaterialId) ?? toolMaterials[0];
  const surfaceSpeedMetric = workMaterial.baseSurfaceSpeedMMin * toolMaterial.speedMultiplier;
  const chipLoadMetric = workMaterial.millingChipLoadMm * toolMaterial.chipMultiplier;
  const drillingFeedMetric = workMaterial.drillingFeedPerRevMm * toolMaterial.chipMultiplier;
  const turningFeedMetric = workMaterial.turningFeedPerRevMm * toolMaterial.chipMultiplier;

  if (unit === "metric") {
    return {
      surfaceSpeed: round(surfaceSpeedMetric, 1),
      millingChipLoad: round(chipLoadMetric, 3),
      drillingFeedPerRev: round(drillingFeedMetric, 3),
      turningFeedPerRev: round(turningFeedMetric, 3),
    };
  }

  return {
    surfaceSpeed: round(conversions.speed(surfaceSpeedMetric, "metric", "imperial"), 0),
    millingChipLoad: round(conversions.length(chipLoadMetric, "metric", "imperial"), 4),
    drillingFeedPerRev: round(conversions.length(drillingFeedMetric, "metric", "imperial"), 4),
    turningFeedPerRev: round(conversions.length(turningFeedMetric, "metric", "imperial"), 4),
  };
}

export function presetLabel<T extends { labels: Record<Locale, string> }>(
  preset: T,
  locale: Locale,
) {
  return preset.labels[locale] ?? preset.labels.en;
}

function round(value: number, decimals: number) {
  return Number(value.toFixed(decimals));
}
