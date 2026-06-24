import { describe, expect, it } from "vitest";
import {
  calculateDrilling,
  calculateMilling,
  calculateTurning,
  chipLoadFromFeedRate,
  drillingOrTurningFeedRate,
  millingFeedRate,
  millingMrr,
  rpmFromSurfaceSpeed,
  surfaceSpeedFromRpm,
  turningMrr,
} from "../src/lib/formulas";

describe("machining formulas", () => {
  it("calculates metric RPM from surface speed and diameter", () => {
    expect(rpmFromSurfaceSpeed(100, 10, "metric")).toBeCloseTo(3183.1, 1);
  });

  it("calculates imperial RPM from SFM and diameter", () => {
    expect(rpmFromSurfaceSpeed(400, 0.5, "imperial")).toBeCloseTo(3056, 0);
  });

  it("calculates surface speed from RPM", () => {
    expect(surfaceSpeedFromRpm(3183.1, 10, "metric")).toBeCloseTo(100, 1);
  });

  it("calculates milling feed rate and chip load", () => {
    const rpm = rpmFromSurfaceSpeed(100, 10, "metric");
    const feedRate = millingFeedRate(rpm, 4, 0.05);

    expect(feedRate).toBeCloseTo(636.62, 2);
    expect(chipLoadFromFeedRate(feedRate, rpm, 4)).toBeCloseTo(0.05, 4);
  });

  it("calculates milling material removal rate", () => {
    expect(millingMrr(4, 5, 600)).toBeCloseTo(12000, 2);
  });

  it("calculates drilling feed rate and cycle-ready result", () => {
    const result = calculateDrilling(
      {
        drillDiameter: 10,
        surfaceSpeed: 80,
        feedPerRev: 0.12,
        holeDepth: 30,
        workMaterial: "mildSteel",
        toolMaterial: "hss",
      },
      "metric",
    );

    expect(result.rpm).toBeCloseTo(2546.48, 2);
    expect(result.feedRate).toBeCloseTo(305.58, 2);
    expect(result.cycleTimeMinutes).toBeCloseTo(0.098, 3);
  });

  it("calculates turning feed and material removal rate", () => {
    const result = calculateTurning(
      {
        workDiameter: 50,
        surfaceSpeed: 150,
        feedPerRev: 0.2,
        depthOfCut: 2,
        workMaterial: "mildSteel",
        toolMaterial: "carbide",
      },
      "metric",
    );

    expect(drillingOrTurningFeedRate(result.rpm, 0.2)).toBeCloseTo(result.feedRate, 5);
    expect(result.rpm).toBeCloseTo(954.93, 2);
    expect(result.mrr).toBeCloseTo(60000, 2);
  });

  it("calculates imperial turning MRR", () => {
    expect(turningMrr(300, 0.01, 0.05, "imperial")).toBeCloseTo(1.8, 3);
  });

  it("returns guardrail warnings for unsafe or invalid values", () => {
    const invalid = calculateMilling(
      {
        cutterDiameter: 0,
        flutes: 4,
        surfaceSpeed: 100,
        chipLoad: 0.05,
        axialDepth: 5,
        radialWidth: 5,
        workMaterial: "aluminum",
        toolMaterial: "hss",
      },
      "metric",
    );

    expect(invalid.warnings.map((warning) => warning.code)).toContain("missingInput");

    const deepDrill = calculateDrilling(
      {
        drillDiameter: 5,
        surfaceSpeed: 100,
        feedPerRev: 0.1,
        holeDepth: 45,
        workMaterial: "mildSteel",
        toolMaterial: "hss",
      },
      "metric",
    );

    expect(deepDrill.warnings.map((warning) => warning.code)).toContain("drillingDeep");
  });
});
