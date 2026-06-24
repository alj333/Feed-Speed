# Feed Speed Workshop Calculator

Local React + TypeScript speed and feed calculator for workshop staff. It supports milling, drilling, and turning with English and Thai UI, metric and imperial units, saved preferences, and recent saved calculations.

## Run

```bash
npm install
npm run dev
```

## Verify

```bash
npm run lint
npm run test
npm run build
```

## Scope

This is an original local implementation inspired by common machining calculator workflows. It does not copy proprietary code, branding, assets, databases, or paid calculator logic from any reference product.

Included modes:

- Milling: RPM, feed rate, feed per tooth, material removal rate, and estimated cut load warnings.
- Drilling: RPM, feed rate, estimated cycle time, and pecking guidance for deep holes.
- Turning: RPM, feed rate, estimated material removal rate, and practical warnings for aggressive feed/depth combinations.

## Formulas

Metric:

- RPM = `(surfaceSpeedMPerMin * 1000) / (PI * diameterMm)`
- Milling feed rate = `RPM * flutes * chipLoadMm`
- Drilling / turning feed rate = `RPM * feedPerRevMm`
- Milling MRR = `radialWidthMm * axialDepthMm * feedRateMmMin`
- Turning MRR estimate = `surfaceSpeedMPerMin * 1000 * feedPerRevMm * depthOfCutMm`

Imperial:

- RPM = `(SFM * 3.82) / diameterIn`
- Milling feed rate = `RPM * flutes * chipLoadIn`
- Drilling / turning feed rate = `RPM * feedPerRevIn`
- Milling MRR = `radialWidthIn * axialDepthIn * feedRateInMin`
- Turning MRR estimate = `SFM * 12 * feedPerRevIn * depthOfCutIn`

## Presets

Starter material presets are included for aluminum, mild steel, stainless steel, brass, cast iron, plastic, and wood/composite. Tool materials include HSS, carbide, and coated carbide. Presets are broad guidance only.

## Safety Disclaimer

Use these values as a starting point. Confirm with your machine, tooling, workholding, and material condition.

ใช้ค่านี้เป็นจุดเริ่มต้นเท่านั้น ควรตรวจสอบกับเครื่องมือจับยึด ดอกกัด/เม็ดมีด และสภาพวัสดุจริงก่อนใช้งาน

## Known Limitations

- Presets are intentionally simple starter guidance, not a professional tooling database.
- The calculator does not account for machine rigidity, tool overhang, coolant, chip thinning, insert geometry, tool wear, or manufacturer-specific recommendations.
- No backend or account sync is included; preferences and recent calculations are stored in LocalStorage.
