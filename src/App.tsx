import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Calculator,
  Factory,
  Gauge,
  Languages,
  Ruler,
  RotateCcw,
  RotateCw,
  Save,
  Settings2,
  SlidersHorizontal,
  Wrench,
} from "lucide-react";
import { NumericField } from "./components/NumericField";
import { RecentCalculations } from "./components/RecentCalculations";
import { ResultCard } from "./components/ResultCard";
import { SegmentedControl } from "./components/SegmentedControl";
import { SelectField } from "./components/SelectField";
import { WarningBanner } from "./components/WarningBanner";
import { createTranslator } from "./lib/i18n";
import type { TranslationKey } from "./lib/i18n";
import {
  calculateDrilling,
  calculateMilling,
  calculateTurning,
  convertForms,
} from "./lib/formulas";
import { getGuidance, presetLabel, toolMaterials, workMaterials } from "./lib/presets";
import type {
  DrillingInputs,
  FormState,
  Locale,
  MillingInputs,
  Mode,
  RecentCalculation,
  ToolMaterialId,
  TurningInputs,
  UnitSystem,
  WorkMaterialId,
} from "./types";

const STORAGE_KEY = "feed-speed-workshop-v1";

interface SavedState {
  locale: Locale;
  unit: UnitSystem;
  mode: Mode;
  recent: RecentCalculation[];
}

const defaultMetricForms: FormState = {
  milling: {
    cutterDiameter: 10,
    flutes: 4,
    surfaceSpeed: 180,
    chipLoad: 0.04,
    axialDepth: 4,
    radialWidth: 3,
    workMaterial: "aluminum",
    toolMaterial: "carbide",
  },
  drilling: {
    drillDiameter: 8,
    surfaceSpeed: 90,
    feedPerRev: 0.12,
    holeDepth: 25,
    workMaterial: "mildSteel",
    toolMaterial: "hss",
  },
  turning: {
    workDiameter: 30,
    surfaceSpeed: 160,
    feedPerRev: 0.18,
    depthOfCut: 1.5,
    workMaterial: "mildSteel",
    toolMaterial: "carbide",
  },
};

function getDefaultForms(unit: UnitSystem) {
  return unit === "metric" ? defaultMetricForms : convertForms(defaultMetricForms, "metric", "imperial");
}

export default function App() {
  const [locale, setLocale] = useState<Locale>("en");
  const [unit, setUnit] = useState<UnitSystem>("metric");
  const [mode, setMode] = useState<Mode>("milling");
  const [forms, setForms] = useState<FormState>(defaultMetricForms);
  const [recent, setRecent] = useState<RecentCalculation[]>([]);
  const [savedFlash, setSavedFlash] = useState(false);

  const t = useMemo(() => createTranslator(locale), [locale]);

  useEffect(() => {
    const saved = readSavedState();
    if (!saved) return;
    setLocale(saved.locale);
    setUnit(saved.unit);
    setMode(saved.mode);
    setRecent(saved.recent);
    setForms(getDefaultForms(saved.unit));
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        locale,
        unit,
        mode,
        recent,
      }),
    );
  }, [locale, unit, mode, recent]);

  const unitLabels = getUnitLabels(unit);
  const activeResult = useMemo(() => {
    if (mode === "milling") return calculateMilling(forms.milling, unit);
    if (mode === "drilling") return calculateDrilling(forms.drilling, unit);
    return calculateTurning(forms.turning, unit);
  }, [forms, mode, unit]);
  const displayRecent = useMemo(
    () =>
      recent.map((item) => ({
        ...item,
        summary: buildRecentSummary(item, t),
      })),
    [recent, t],
  );

  const warnings = activeResult.warnings.map((warning) => ({
    level: warning.level,
    text: t(warning.code as TranslationKey),
  }));

  const workOptions = workMaterials.map((material) => ({
    value: material.id,
    label: presetLabel(material, locale),
  }));

  const toolOptions = toolMaterials.map((material) => ({
    value: material.id,
    label: presetLabel(material, locale),
  }));

  function updateUnit(nextUnit: UnitSystem) {
    setForms((currentForms) => convertForms(currentForms, unit, nextUnit));
    setUnit(nextUnit);
  }

  function updateMilling<K extends keyof MillingInputs>(key: K, value: MillingInputs[K]) {
    setForms((currentForms) => ({
      ...currentForms,
      milling: { ...currentForms.milling, [key]: value },
    }));
  }

  function updateDrilling<K extends keyof DrillingInputs>(key: K, value: DrillingInputs[K]) {
    setForms((currentForms) => ({
      ...currentForms,
      drilling: { ...currentForms.drilling, [key]: value },
    }));
  }

  function updateTurning<K extends keyof TurningInputs>(key: K, value: TurningInputs[K]) {
    setForms((currentForms) => ({
      ...currentForms,
      turning: { ...currentForms.turning, [key]: value },
    }));
  }

  function applyGuidance() {
    const activeInputs = forms[mode];
    const guidance = getGuidance(activeInputs.workMaterial, activeInputs.toolMaterial, unit);
    if (mode === "milling") {
      setForms((currentForms) => ({
        ...currentForms,
        milling: {
          ...currentForms.milling,
          surfaceSpeed: guidance.surfaceSpeed,
          chipLoad: guidance.millingChipLoad,
        },
      }));
    }
    if (mode === "drilling") {
      setForms((currentForms) => ({
        ...currentForms,
        drilling: {
          ...currentForms.drilling,
          surfaceSpeed: guidance.surfaceSpeed,
          feedPerRev: guidance.drillingFeedPerRev,
        },
      }));
    }
    if (mode === "turning") {
      setForms((currentForms) => ({
        ...currentForms,
        turning: {
          ...currentForms.turning,
          surfaceSpeed: guidance.surfaceSpeed,
          feedPerRev: guidance.turningFeedPerRev,
        },
      }));
    }
  }

  function resetDefaults() {
    setForms(getDefaultForms(unit));
  }

  function saveRecent() {
    const item: RecentCalculation = {
      id: crypto.randomUUID(),
      savedAt: new Date().toISOString(),
      mode,
      unit,
      inputs: forms[mode],
      summary: buildSummary(mode, unit, forms, t),
    };
    setRecent((items) => [item, ...items].slice(0, 6));
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1500);
  }

  function restoreRecent(item: RecentCalculation) {
    const nextForms = unit === item.unit ? forms : convertForms(forms, unit, item.unit);
    setUnit(item.unit);
    setMode(item.mode);
    setForms({
      ...nextForms,
      [item.mode]: item.inputs,
    });
  }

  const modeOptions = [
    { value: "milling" as const, label: t("mode_milling"), icon: <Gauge className="h-4 w-4" /> },
    {
      value: "drilling" as const,
      label: t("mode_drilling"),
      icon: <Settings2 className="h-4 w-4" />,
    },
    {
      value: "turning" as const,
      label: t("mode_turning"),
      icon: <RotateCw className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-steel-50 text-steel-950">
      <header className="sticky top-0 z-20 border-b border-steel-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-coolant-700">
              <Calculator className="h-4 w-4" />
              {t("localCalculator")}
            </div>
            <h1 className="break-words text-xl font-black leading-tight text-steel-950 md:text-2xl">
              {t("appTitle")}
            </h1>
            <p className="mt-1 max-w-3xl text-sm leading-snug text-steel-600">{t("appSubtitle")}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:w-[420px]">
            <SegmentedControl
              label={t("language")}
              value={locale}
              onChange={setLocale}
              options={[
                { value: "en", label: "EN", icon: <Languages className="h-4 w-4" /> },
                { value: "th", label: "TH", icon: <Languages className="h-4 w-4" /> },
              ]}
            />
            <SegmentedControl
              label={t("units")}
              value={unit}
              onChange={updateUnit}
              options={[
                { value: "metric", label: t("metric"), icon: <Ruler className="h-4 w-4" /> },
                { value: "imperial", label: t("imperial"), icon: <Ruler className="h-4 w-4" /> },
              ]}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-4 px-4 py-4 md:px-6 md:py-6">
        <section className="rounded-md border border-coolant-500/20 bg-coolant-500/10 p-3 text-sm font-medium leading-snug text-steel-800">
          {t("safetyNote")}
        </section>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,0.95fr)_minmax(360px,0.65fr)]">
          <section className="grid gap-4">
            <div className="rounded-md border border-steel-200 bg-white p-4 shadow-panel">
              <SegmentedControl label={t("setup")} value={mode} onChange={setMode} options={modeOptions} />
            </div>

            <div className="rounded-md border border-steel-200 bg-white p-4 shadow-panel">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-steel-950">{t("results")}</h2>
                  <p className="text-sm font-medium text-steel-500">{modeLabel(mode, t)}</p>
                </div>
                <button
                  type="button"
                  onClick={saveRecent}
                  className="inline-flex min-h-10 items-center gap-2 rounded-md bg-steel-900 px-3 text-sm font-bold text-white transition hover:bg-steel-800"
                >
                  <Save className="h-4 w-4" />
                  {savedFlash ? t("saved") : t("saveCalculation")}
                </button>
              </div>
              <div className="mb-4">
                <WarningBanner items={warnings} okText={t("noWarnings")} />
              </div>
              {renderResults(mode, activeResult, unitLabels, t)}
            </div>
          </section>

          <aside className="grid gap-4">
            <section className="rounded-md border border-steel-200 bg-white p-4 shadow-panel">
              <div className="mb-4 flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-coolant-700" />
                <h2 className="text-lg font-black text-steel-950">{t("inputs")}</h2>
              </div>

              <div className="mb-4 grid gap-3 sm:grid-cols-2">
                <SelectField
                  label={t("workMaterial")}
                  value={forms[mode].workMaterial}
                  options={workOptions}
                  onChange={(value) => updateActiveMaterial(mode, value, "work")}
                />
                <SelectField
                  label={t("toolMaterial")}
                  value={forms[mode].toolMaterial}
                  options={toolOptions}
                  onChange={(value) => updateActiveMaterial(mode, value, "tool")}
                />
              </div>

              <div className="mb-4 rounded-md border border-dashed border-steel-300 bg-steel-50 p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-black text-steel-900">
                  <Factory className="h-4 w-4 text-coolant-700" />
                  {t("guidance")}
                </div>
                <p className="mb-3 text-xs font-medium leading-snug text-steel-600">
                  {t("guidanceNote")}
                </p>
                <button
                  type="button"
                  onClick={applyGuidance}
                  className="inline-flex min-h-10 items-center gap-2 rounded-md border border-coolant-600 bg-white px-3 text-sm font-bold text-coolant-700 transition hover:bg-coolant-500/10"
                >
                  <Wrench className="h-4 w-4" />
                  {t("applyGuidance")}
                </button>
              </div>

              {mode === "milling"
                ? renderMillingFields(forms.milling, updateMilling, unitLabels, t)
                : null}
              {mode === "drilling"
                ? renderDrillingFields(forms.drilling, updateDrilling, unitLabels, t)
                : null}
              {mode === "turning"
                ? renderTurningFields(forms.turning, updateTurning, unitLabels, t)
                : null}

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={resetDefaults}
                  className="inline-flex min-h-10 items-center gap-2 rounded-md border border-steel-300 bg-white px-3 text-sm font-bold text-steel-700 transition hover:bg-steel-100"
                >
                  <RotateCcw className="h-4 w-4" />
                  {t("resetDefaults")}
                </button>
              </div>
            </section>
          </aside>
        </div>

        <RecentCalculations
          items={displayRecent}
          locale={locale}
          t={t}
          onRestore={restoreRecent}
          onClear={() => setRecent([])}
        />
      </main>
    </div>
  );

  function updateActiveMaterial(modeToUpdate: Mode, value: string, type: "work" | "tool") {
    if (type === "work") {
      const workMaterial = value as WorkMaterialId;
      if (modeToUpdate === "milling") updateMilling("workMaterial", workMaterial);
      if (modeToUpdate === "drilling") updateDrilling("workMaterial", workMaterial);
      if (modeToUpdate === "turning") updateTurning("workMaterial", workMaterial);
      return;
    }

    const toolMaterial = value as ToolMaterialId;
    if (modeToUpdate === "milling") updateMilling("toolMaterial", toolMaterial);
    if (modeToUpdate === "drilling") updateDrilling("toolMaterial", toolMaterial);
    if (modeToUpdate === "turning") updateTurning("toolMaterial", toolMaterial);
  }
}

function renderMillingFields(
  inputs: MillingInputs,
  update: <K extends keyof MillingInputs>(key: K, value: MillingInputs[K]) => void,
  units: ReturnType<typeof getUnitLabels>,
  t: (key: TranslationKey) => string,
) {
  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumericField
          label={t("cutterDiameter")}
          value={inputs.cutterDiameter}
          onChange={(value) => update("cutterDiameter", value)}
          unit={units.length}
          helper={t("diameterHelp")}
          step={units.lengthStep}
        />
        <NumericField
          label={t("flutes")}
          value={inputs.flutes}
          onChange={(value) => update("flutes", Math.max(0, Math.round(value)))}
          unit={t("count")}
          helper={t("fluteHelp")}
          step={1}
        />
        <NumericField
          label={t("surfaceSpeed")}
          value={inputs.surfaceSpeed}
          onChange={(value) => update("surfaceSpeed", value)}
          unit={units.surfaceSpeed}
          helper={t("surfaceSpeedHelp")}
          step={units.speedStep}
        />
        <NumericField
          label={t("chipLoad")}
          value={inputs.chipLoad}
          onChange={(value) => update("chipLoad", value)}
          unit={units.feedPerTooth}
          helper={t("chipLoadHelp")}
          step={units.feedStep}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumericField
          label={t("axialDepth")}
          value={inputs.axialDepth}
          onChange={(value) => update("axialDepth", value)}
          unit={units.length}
          helper={t("depthHelp")}
          step={units.lengthStep}
        />
        <NumericField
          label={t("radialWidth")}
          value={inputs.radialWidth}
          onChange={(value) => update("radialWidth", value)}
          unit={units.length}
          helper={t("radialHelp")}
          step={units.lengthStep}
        />
      </div>
    </div>
  );
}

function renderDrillingFields(
  inputs: DrillingInputs,
  update: <K extends keyof DrillingInputs>(key: K, value: DrillingInputs[K]) => void,
  units: ReturnType<typeof getUnitLabels>,
  t: (key: TranslationKey) => string,
) {
  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumericField
          label={t("drillDiameter")}
          value={inputs.drillDiameter}
          onChange={(value) => update("drillDiameter", value)}
          unit={units.length}
          helper={t("diameterHelp")}
          step={units.lengthStep}
        />
        <NumericField
          label={t("surfaceSpeed")}
          value={inputs.surfaceSpeed}
          onChange={(value) => update("surfaceSpeed", value)}
          unit={units.surfaceSpeed}
          helper={t("surfaceSpeedHelp")}
          step={units.speedStep}
        />
        <NumericField
          label={t("feedPerRev")}
          value={inputs.feedPerRev}
          onChange={(value) => update("feedPerRev", value)}
          unit={units.feedPerRev}
          helper={t("feedPerRevHelp")}
          step={units.feedStep}
        />
        <NumericField
          label={t("holeDepth")}
          value={inputs.holeDepth}
          onChange={(value) => update("holeDepth", value)}
          unit={units.length}
          helper={t("holeDepthHelp")}
          step={units.lengthStep}
        />
      </div>
    </div>
  );
}

function renderTurningFields(
  inputs: TurningInputs,
  update: <K extends keyof TurningInputs>(key: K, value: TurningInputs[K]) => void,
  units: ReturnType<typeof getUnitLabels>,
  t: (key: TranslationKey) => string,
) {
  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <NumericField
          label={t("workDiameter")}
          value={inputs.workDiameter}
          onChange={(value) => update("workDiameter", value)}
          unit={units.length}
          helper={t("diameterHelp")}
          step={units.lengthStep}
        />
        <NumericField
          label={t("surfaceSpeed")}
          value={inputs.surfaceSpeed}
          onChange={(value) => update("surfaceSpeed", value)}
          unit={units.surfaceSpeed}
          helper={t("surfaceSpeedHelp")}
          step={units.speedStep}
        />
        <NumericField
          label={t("feedPerRev")}
          value={inputs.feedPerRev}
          onChange={(value) => update("feedPerRev", value)}
          unit={units.feedPerRev}
          helper={t("feedPerRevHelp")}
          step={units.feedStep}
        />
        <NumericField
          label={t("depthOfCut")}
          value={inputs.depthOfCut}
          onChange={(value) => update("depthOfCut", value)}
          unit={units.length}
          helper={t("depthHelp")}
          step={units.lengthStep}
        />
      </div>
    </div>
  );
}

function renderResults(
  mode: Mode,
  result: ReturnType<typeof calculateMilling> | ReturnType<typeof calculateDrilling> | ReturnType<typeof calculateTurning>,
  units: ReturnType<typeof getUnitLabels>,
  t: (key: TranslationKey) => string,
) {
  if (mode === "milling") {
    const milling = result as ReturnType<typeof calculateMilling>;
    const loadKey = milling.loadIndex >= 1.5 ? "loadAggressive" : milling.loadIndex >= 0.85 ? "loadModerate" : "loadLight";
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <ResultCard label={t("spindleSpeed")} value={formatNumber(milling.rpm, 0)} unit="RPM" icon={<Gauge className="h-4 w-4" />} tone="primary" />
        <ResultCard label={t("feedRate")} value={formatNumber(milling.feedRate, 1)} unit={units.feedRate} icon={<Activity className="h-4 w-4" />} tone="primary" />
        <ResultCard label={t("feedPerTooth")} value={formatNumber(milling.feedPerTooth, units.feedDecimals)} unit={units.feedPerTooth} icon={<Settings2 className="h-4 w-4" />} />
        <ResultCard label={t("mrr")} value={formatNumber(milling.mrr, 1)} unit={units.mrr} icon={<Calculator className="h-4 w-4" />} />
        <ResultCard label={t("cutLoad")} value={t(loadKey)} unit={`${formatNumber(milling.loadIndex, 2)} ${t("ratio")}`} icon={<Wrench className="h-4 w-4" />} tone={loadKey === "loadAggressive" ? "amber" : "neutral"} />
      </div>
    );
  }

  if (mode === "drilling") {
    const drilling = result as ReturnType<typeof calculateDrilling>;
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <ResultCard label={t("rpm")} value={formatNumber(drilling.rpm, 0)} unit="RPM" icon={<Gauge className="h-4 w-4" />} tone="primary" />
        <ResultCard label={t("feedRate")} value={formatNumber(drilling.feedRate, 1)} unit={units.feedRate} icon={<Activity className="h-4 w-4" />} tone="primary" />
        <ResultCard label={t("cycleTime")} value={formatCycleTime(drilling.cycleTimeMinutes, t)} icon={<Calculator className="h-4 w-4" />} />
        <ResultCard label={t("pecking")} value={`${formatNumber(drilling.depthRatio, 1)}:1`} unit={t("ratio")} icon={<Settings2 className="h-4 w-4" />} tone={drilling.depthRatio >= 4 ? "amber" : "neutral"} />
      </div>
    );
  }

  const turning = result as ReturnType<typeof calculateTurning>;
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <ResultCard label={t("rpm")} value={formatNumber(turning.rpm, 0)} unit="RPM" icon={<Gauge className="h-4 w-4" />} tone="primary" />
      <ResultCard label={t("feedRate")} value={formatNumber(turning.feedRate, 1)} unit={units.feedRate} icon={<Activity className="h-4 w-4" />} tone="primary" />
      <ResultCard label={t("turningMrr")} value={formatNumber(turning.mrr, 1)} unit={units.mrr} icon={<Calculator className="h-4 w-4" />} />
    </div>
  );
}

function buildSummary(
  mode: Mode,
  unit: UnitSystem,
  forms: FormState,
  t: (key: TranslationKey) => string,
) {
  const units = getUnitLabels(unit);
  if (mode === "milling") {
    const result = calculateMilling(forms.milling, unit);
    return {
      primary: `${t("mode_milling")} - ${formatNumber(result.rpm, 0)} RPM`,
      secondary: `${formatNumber(result.feedRate, 1)} ${units.feedRate}`,
      detail: `${t("mrr")}: ${formatNumber(result.mrr, 1)} ${units.mrr}`,
    };
  }
  if (mode === "drilling") {
    const result = calculateDrilling(forms.drilling, unit);
    return {
      primary: `${t("mode_drilling")} - ${formatNumber(result.rpm, 0)} RPM`,
      secondary: `${formatNumber(result.feedRate, 1)} ${units.feedRate}`,
      detail: `${t("cycleTime")}: ${formatCycleTime(result.cycleTimeMinutes, t)}`,
    };
  }
  const result = calculateTurning(forms.turning, unit);
  return {
    primary: `${t("mode_turning")} - ${formatNumber(result.rpm, 0)} RPM`,
    secondary: `${formatNumber(result.feedRate, 1)} ${units.feedRate}`,
    detail: `${t("turningMrr")}: ${formatNumber(result.mrr, 1)} ${units.mrr}`,
  };
}

function buildRecentSummary(item: RecentCalculation, t: (key: TranslationKey) => string) {
  const defaultForms = getDefaultForms(item.unit);
  return buildSummary(
    item.mode,
    item.unit,
    {
      ...defaultForms,
      [item.mode]: item.inputs,
    },
    t,
  );
}

function modeLabel(mode: Mode, t: (key: TranslationKey) => string) {
  if (mode === "milling") return t("mode_milling");
  if (mode === "drilling") return t("mode_drilling");
  return t("mode_turning");
}

function getUnitLabels(unit: UnitSystem) {
  return unit === "metric"
    ? {
        length: "mm",
        surfaceSpeed: "m/min",
        feedRate: "mm/min",
        feedPerTooth: "mm/tooth",
        feedPerRev: "mm/rev",
        mrr: "mm3/min",
        feedDecimals: 3,
        lengthStep: 0.1,
        speedStep: 1,
        feedStep: 0.001,
      }
    : {
        length: "in",
        surfaceSpeed: "SFM",
        feedRate: "in/min",
        feedPerTooth: "in/tooth",
        feedPerRev: "in/rev",
        mrr: "in3/min",
        feedDecimals: 4,
        lengthStep: 0.001,
        speedStep: 1,
        feedStep: 0.0001,
      };
}

function formatNumber(value: number, decimals: number) {
  if (!Number.isFinite(value)) return "--";
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(value);
}

function formatCycleTime(minutes: number, t: (key: TranslationKey) => string) {
  if (!Number.isFinite(minutes)) return "--";
  if (minutes < 1) return `${formatNumber(minutes * 60, 0)} ${t("seconds")}`;
  return `${formatNumber(minutes, 2)} ${t("minutes")}`;
}

function readSavedState(): SavedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      locale?: Locale;
      unit?: UnitSystem;
      mode?: Mode;
      recent?: RecentCalculation[];
    };
    return {
      locale: parsed.locale === "th" ? "th" : "en",
      unit: parsed.unit === "imperial" ? "imperial" : "metric",
      mode:
        parsed.mode === "drilling" || parsed.mode === "turning" || parsed.mode === "milling"
          ? parsed.mode
          : "milling",
      recent: Array.isArray(parsed.recent) ? parsed.recent.slice(0, 6) : [],
    };
  } catch {
    return null;
  }
}
