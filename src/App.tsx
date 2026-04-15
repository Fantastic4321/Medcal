import { useEffect, useMemo, useState, type ReactNode } from "react";

type Theme = "dark" | "light";
type Sex = "female" | "male";
type Section = "General" | "Lab" | "Pharmacy" | "Pediatrics";
type RateUnit = "mcg/kg/min" | "mg/kg/min" | "mcg/kg/hr" | "mg/kg/hr";
type DoseUnit = "mcg/kg" | "mg/kg";

type CalculatorKey =
  | "bmi"
  | "bsa"
  | "map"
  | "qtc"
  | "egfr"
  | "crcl"
  | "anionGap"
  | "correctedSodium"
  | "correctedCalcium"
  | "osmGap"
  | "potassiumDeficit"
  | "maintenance"
  | "infusionRate"
  | "doseUnitConverter"
  | "alligation"
  | "dripRate"
  | "youngFormula"
  | "clarkFormula";

type CalculatorMeta = {
  key: CalculatorKey;
  label: string;
  section: Section;
};

type InfusionPreset = {
  key: string;
  name: string;
  drugMg: string;
  volumeMl: string;
  unit: RateUnit;
};

type FluidOption = {
  key: string;
  label: string;
  dextrosePercent: number | null;
  salinePercent: number | null;
};

const sectionOrder: Section[] = ["General", "Lab", "Pharmacy", "Pediatrics"];

const calculatorList: CalculatorMeta[] = [
  { key: "bmi", label: "BMI", section: "General" },
  { key: "bsa", label: "BSA", section: "General" },
  { key: "map", label: "MAP", section: "General" },
  { key: "qtc", label: "QTc (Bazett)", section: "General" },
  { key: "egfr", label: "eGFR", section: "Lab" },
  { key: "crcl", label: "CrCl", section: "Lab" },
  { key: "anionGap", label: "Anion Gap", section: "Lab" },
  { key: "correctedSodium", label: "Corrected Sodium", section: "Lab" },
  { key: "correctedCalcium", label: "Corrected Calcium", section: "Lab" },
  { key: "osmGap", label: "Osm Gap", section: "Lab" },
  { key: "potassiumDeficit", label: "Potassium Deficit", section: "Lab" },
  { key: "maintenance", label: "Maintenance Fluids", section: "Pharmacy" },
  { key: "infusionRate", label: "Infusion by Drug", section: "Pharmacy" },
  { key: "doseUnitConverter", label: "Dose Unit Converter", section: "Pharmacy" },
  { key: "alligation", label: "Alligation", section: "Pharmacy" },
  { key: "dripRate", label: "Drip Rate", section: "Pharmacy" },
  { key: "youngFormula", label: "Young Formula", section: "Pediatrics" },
  { key: "clarkFormula", label: "Clark Formula", section: "Pediatrics" },
];

const infusionPresets: InfusionPreset[] = [
  { key: "custom", name: "Custom", drugMg: "200", volumeMl: "250", unit: "mcg/kg/min" },
  { key: "norepinephrine", name: "Norepinephrine", drugMg: "4", volumeMl: "250", unit: "mcg/kg/min" },
  { key: "epinephrine", name: "Epinephrine", drugMg: "4", volumeMl: "250", unit: "mcg/kg/min" },
  { key: "dopamine", name: "Dopamine", drugMg: "400", volumeMl: "250", unit: "mcg/kg/min" },
  { key: "dobutamine", name: "Dobutamine", drugMg: "500", volumeMl: "250", unit: "mcg/kg/min" },
  { key: "midazolam", name: "Midazolam", drugMg: "100", volumeMl: "100", unit: "mg/kg/hr" },
];

const fluidOptions: FluidOption[] = [
  { key: "d50w", label: "D50W", dextrosePercent: 50, salinePercent: 0 },
  { key: "d25w", label: "D25W", dextrosePercent: 25, salinePercent: 0 },
  { key: "d20w", label: "D20W", dextrosePercent: 20, salinePercent: 0 },
  { key: "d10w", label: "D10W", dextrosePercent: 10, salinePercent: 0 },
  { key: "d2_5w", label: "D2.5W", dextrosePercent: 2.5, salinePercent: 0 },
  { key: "d5w", label: "D5W", dextrosePercent: 5, salinePercent: 0 },
  { key: "d10ns", label: "D10NS", dextrosePercent: 10, salinePercent: 0.9 },
  { key: "d10halfns", label: "D10 1/2 NS", dextrosePercent: 10, salinePercent: 0.45 },
  { key: "d10fifthns", label: "D10 1/5 NS", dextrosePercent: 10, salinePercent: 0.18 },
  { key: "d5ns", label: "D5NS", dextrosePercent: 5, salinePercent: 0.9 },
  { key: "d5halfns", label: "D5 1/2 NS", dextrosePercent: 5, salinePercent: 0.45 },
  { key: "d5fifthns", label: "D5 1/5 NS", dextrosePercent: 5, salinePercent: 0.18 },
  { key: "d2_5ns", label: "D2.5NS", dextrosePercent: 2.5, salinePercent: 0.9 },
  { key: "d2_5halfns", label: "D2.5 1/2 NS", dextrosePercent: 2.5, salinePercent: 0.45 },
  { key: "d2_5fifthns", label: "D2.5 1/5 NS", dextrosePercent: 2.5, salinePercent: 0.18 },
  { key: "ns", label: "NS (0.9% NaCl)", dextrosePercent: 0, salinePercent: 0.9 },
  { key: "halfns", label: "1/2 NS (0.45% NaCl)", dextrosePercent: 0, salinePercent: 0.45 },
  { key: "fifthns", label: "1/5 NS (0.18% NaCl)", dextrosePercent: 0, salinePercent: 0.18 },
  { key: "saline3", label: "3% NaCl", dextrosePercent: 0, salinePercent: 3 },
  { key: "sterile", label: "Sterile Water", dextrosePercent: 0, salinePercent: 0 },
  { key: "custom", label: "Custom", dextrosePercent: null, salinePercent: null },
];

function toNumber(value: string) {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function isPositive(value: number | null): value is number {
  return value !== null && value > 0;
}

function formatResult(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "-";
  return value.toFixed(2);
}

function nearlyEqual(a: number, b: number, tolerance = 1e-6) {
  return Math.abs(a - b) <= tolerance;
}

function solveAlligationRatio(sourceA: FluidOption, sourceB: FluidOption, target: FluidOption) {
  const components = [
    {
      name: "dextrose",
      a: sourceA.dextrosePercent,
      b: sourceB.dextrosePercent,
      t: target.dextrosePercent,
    },
    {
      name: "saline",
      a: sourceA.salinePercent,
      b: sourceB.salinePercent,
      t: target.salinePercent,
    },
  ];

  const fractions: number[] = [];

  for (const component of components) {
    if (
      component.a === null ||
      component.b === null ||
      component.t === null ||
      component.a < 0 ||
      component.b < 0 ||
      component.t < 0
    ) {
      return { ratioA: null, error: "Missing component concentrations in one of the selected fluids." };
    }

    if (nearlyEqual(component.a, component.b)) {
      if (!nearlyEqual(component.t, component.a)) {
        return {
          ratioA: null,
          error: `Selected solutions cannot achieve target ${component.name} concentration.`,
        };
      }
      continue;
    }

    fractions.push((component.t - component.b) / (component.a - component.b));
  }

  if (fractions.length === 0) {
    return { ratioA: null, error: "Solution A and Solution B are identical in composition." };
  }

  const ratioA = fractions.reduce((sum, value) => sum + value, 0) / fractions.length;
  const mismatch = fractions.some((value) => !nearlyEqual(value, ratioA, 1e-4));
  if (mismatch) {
    return {
      ratioA: null,
      error: "This pair cannot hit both dextrose and saline targets at the same time.",
    };
  }

  if (ratioA < -1e-4 || ratioA > 1 + 1e-4) {
    return {
      ratioA: null,
      error: "Target concentration is outside the achievable range for this pair.",
    };
  }

  return {
    ratioA: Math.min(Math.max(ratioA, 0), 1),
    error: null,
  };
}

function pickSourcePairForTarget(target: FluidOption | undefined, options: FluidOption[]) {
  if (!target) return null;

  let bestPair: { sourceAKey: string; sourceBKey: string; score: number } | null = null;

  for (let i = 0; i < options.length; i += 1) {
    for (let j = 0; j < options.length; j += 1) {
      if (i === j) continue;
      const sourceA = options[i];
      const sourceB = options[j];
      if (sourceA.key === target.key || sourceB.key === target.key) continue;

      const solved = solveAlligationRatio(sourceA, sourceB, target);
      if (solved.ratioA === null) continue;

      const ratioScore = Math.abs(0.5 - solved.ratioA);
      if (!bestPair || ratioScore < bestPair.score) {
        bestPair = { sourceAKey: sourceA.key, sourceBKey: sourceB.key, score: ratioScore };
      }
    }
  }

  if (!bestPair) return null;
  return { sourceAKey: bestPair.sourceAKey, sourceBKey: bestPair.sourceBKey };
}

function rateUnitToMgPerKgMin(value: number, unit: RateUnit) {
  if (unit === "mg/kg/min") return value;
  if (unit === "mcg/kg/min") return value / 1000;
  if (unit === "mg/kg/hr") return value / 60;
  return value / (1000 * 60);
}

function mgPerKgMinToUnit(value: number, unit: RateUnit) {
  if (unit === "mg/kg/min") return value;
  if (unit === "mcg/kg/min") return value * 1000;
  if (unit === "mg/kg/hr") return value * 60;
  return value * 1000 * 60;
}

export default function App() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [section, setSection] = useState<Section>("General");
  const [activeCalc, setActiveCalc] = useState<CalculatorKey>("bmi");

  const [weightKg, setWeightKg] = useState("70");
  const [heightCm, setHeightCm] = useState("170");
  const [ageYears, setAgeYears] = useState("35");
  const [sex, setSex] = useState<Sex>("female");
  const [serumCreatinine, setSerumCreatinine] = useState("1.0");

  const [sodium, setSodium] = useState("140");
  const [chloride, setChloride] = useState("104");
  const [bicarb, setBicarb] = useState("24");
  const [glucose, setGlucose] = useState("300");
  const [measuredSodium, setMeasuredSodium] = useState("130");
  const [totalCalcium, setTotalCalcium] = useState("8.2");
  const [albumin, setAlbumin] = useState("3.0");
  const [bun, setBun] = useState("20");
  const [measuredOsm, setMeasuredOsm] = useState("305");
  const [serumPotassium, setSerumPotassium] = useState("2.8");
  const [targetPotassium, setTargetPotassium] = useState("4.0");

  const [sbp, setSbp] = useState("120");
  const [dbp, setDbp] = useState("75");
  const [qtMs, setQtMs] = useState("420");
  const [heartRate, setHeartRate] = useState("80");

  const [maintenanceWeight, setMaintenanceWeight] = useState("70");
  const [dehydrationPercent, setDehydrationPercent] = useState("0");
  const [preset, setPreset] = useState("custom");
  const [infusionDose, setInfusionDose] = useState("0.08");
  const [infusionWeightKg, setInfusionWeightKg] = useState("70");
  const [infusionDrugMg, setInfusionDrugMg] = useState("4");
  const [infusionVolumeMl, setInfusionVolumeMl] = useState("250");
  const [infusionUnit, setInfusionUnit] = useState<RateUnit>("mcg/kg/min");

  const [converterMode, setConverterMode] = useState<"rate" | "dose">("rate");
  const [converterValue, setConverterValue] = useState("5");
  const [converterRateUnit, setConverterRateUnit] = useState<RateUnit>("mcg/kg/min");
  const [converterDoseUnit, setConverterDoseUnit] = useState<DoseUnit>("mg/kg");

  const [targetFluidKey, setTargetFluidKey] = useState("d10w");
  const [totalVolume, setTotalVolume] = useState("500");
  const [highFluidKey, setHighFluidKey] = useState("d50w");
  const [lowFluidKey, setLowFluidKey] = useState("d5w");

  const [dripVolume, setDripVolume] = useState("500");
  const [dripHours, setDripHours] = useState("8");
  const [dropFactor, setDropFactor] = useState("20");

  const [adultDoseYoung, setAdultDoseYoung] = useState("500");
  const [youngAge, setYoungAge] = useState("6");
  const [adultDoseClark, setAdultDoseClark] = useState("500");
  const [clarkWeightKg, setClarkWeightKg] = useState("20");

  const calculatorsInSection = calculatorList.filter((item) => item.section === section);
  const isDark = theme === "dark";
  const mixableFluidOptions = fluidOptions.filter((item) => item.key !== "custom");
  const highFluid = fluidOptions.find((item) => item.key === highFluidKey);
  const lowFluid = fluidOptions.find((item) => item.key === lowFluidKey);
  const targetFluid = fluidOptions.find((item) => item.key === targetFluidKey);
  const highFluidLabel = highFluid?.label ?? "High fluid";
  const lowFluidLabel = lowFluid?.label ?? "Low fluid";
  const solutionAOptions = mixableFluidOptions;
  const solutionBOptions = mixableFluidOptions.filter((option) => option.key !== highFluidKey);

  useEffect(() => {
    if (!calculatorsInSection.some((item) => item.key === activeCalc)) {
      setActiveCalc(calculatorsInSection[0].key);
    }
  }, [section, activeCalc, calculatorsInSection]);

  useEffect(() => {
    if (solutionAOptions.length > 0 && !solutionAOptions.some((item) => item.key === highFluidKey)) {
      setHighFluidKey(solutionAOptions[0].key);
    }

    if (solutionBOptions.length > 0 && !solutionBOptions.some((item) => item.key === lowFluidKey)) {
      setLowFluidKey(solutionBOptions[0].key);
    }
  }, [solutionAOptions, solutionBOptions, highFluidKey, lowFluidKey]);

  useEffect(() => {
    if (highFluidKey !== lowFluidKey) return;
    const alternative = solutionBOptions.find((item) => item.key !== highFluidKey);
    if (alternative) setLowFluidKey(alternative.key);
  }, [highFluidKey, lowFluidKey, solutionBOptions]);

  const weight = toNumber(weightKg);
  const height = toNumber(heightCm);
  const years = toNumber(ageYears);
  const scr = toNumber(serumCreatinine);

  const bmiResult = useMemo(() => {
    if (!isPositive(weight) || !isPositive(height)) return null;
    const heightM = height / 100;
    const bmi = weight / (heightM * heightM);
    let category = "Normal";
    if (bmi < 18.5) category = "Underweight";
    else if (bmi >= 25 && bmi < 30) category = "Overweight";
    else if (bmi >= 30) category = "Obesity";
    return { value: bmi, category };
  }, [weight, height]);

  const bsaResult = useMemo(() => {
    if (!isPositive(weight) || !isPositive(height)) return null;
    return Math.sqrt((weight * height) / 3600);
  }, [weight, height]);

  const mapResult = useMemo(() => {
    const systolic = toNumber(sbp);
    const diastolic = toNumber(dbp);
    if (!isPositive(systolic) || !isPositive(diastolic)) return null;
    return (systolic + 2 * diastolic) / 3;
  }, [sbp, dbp]);

  const qtcResult = useMemo(() => {
    const qt = toNumber(qtMs);
    const hr = toNumber(heartRate);
    if (!isPositive(qt) || !isPositive(hr)) return null;
    const rr = 60 / hr;
    return qt / Math.sqrt(rr);
  }, [qtMs, heartRate]);

  const egfrResult = useMemo(() => {
    if (!isPositive(scr) || !isPositive(years)) return null;
    const k = sex === "female" ? 0.7 : 0.9;
    const alpha = sex === "female" ? -0.241 : -0.302;
    const sexFactor = sex === "female" ? 1.012 : 1;
    const minTerm = Math.min(scr / k, 1);
    const maxTerm = Math.max(scr / k, 1);
    return 142 * minTerm ** alpha * maxTerm ** -1.2 * 0.9938 ** years * sexFactor;
  }, [scr, years, sex]);

  const crclResult = useMemo(() => {
    if (!isPositive(scr) || !isPositive(years) || !isPositive(weight)) return null;
    const sexFactor = sex === "female" ? 0.85 : 1;
    return (((140 - years) * weight) / (72 * scr)) * sexFactor;
  }, [scr, years, weight, sex]);

  const anionGapResult = useMemo(() => {
    const na = toNumber(sodium);
    const cl = toNumber(chloride);
    const hco3 = toNumber(bicarb);
    if (na === null || cl === null || hco3 === null) return null;
    return na - (cl + hco3);
  }, [sodium, chloride, bicarb]);

  const correctedSodiumResult = useMemo(() => {
    const na = toNumber(measuredSodium);
    const glu = toNumber(glucose);
    if (na === null || !isPositive(glu)) return null;
    return na + Math.max((glu - 100) / 100, 0) * 1.6;
  }, [measuredSodium, glucose]);

  const correctedCalciumResult = useMemo(() => {
    const ca = toNumber(totalCalcium);
    const alb = toNumber(albumin);
    if (ca === null || alb === null) return null;
    return ca + 0.8 * (4 - alb);
  }, [totalCalcium, albumin]);

  const osmGapResult = useMemo(() => {
    const na = toNumber(sodium);
    const glu = toNumber(glucose);
    const urea = toNumber(bun);
    const measured = toNumber(measuredOsm);
    if (na === null || glu === null || urea === null || measured === null) return null;
    const calculated = 2 * na + glu / 18 + urea / 2.8;
    return { calculated, gap: measured - calculated };
  }, [sodium, glucose, bun, measuredOsm]);

  const potassiumDeficitResult = useMemo(() => {
    const currentK = toNumber(serumPotassium);
    const targetK = toNumber(targetPotassium);
    if (!isPositive(currentK) || !isPositive(targetK) || !isPositive(weight)) return null;
    if (targetK <= currentK) return { deficit: 0, increaseNeeded: 0 };

    const increaseNeeded = targetK - currentK;
    const estimatedDeficit = increaseNeeded * weight * 0.4;
    return { deficit: estimatedDeficit, increaseNeeded };
  }, [serumPotassium, targetPotassium, weight]);

  const maintenanceResult = useMemo(() => {
    const w = toNumber(maintenanceWeight);
    const dehydration = toNumber(dehydrationPercent);
    if (!isPositive(w) || dehydration === null || dehydration < 0) return null;

    let hourlyRate = 0;
    if (w <= 10) hourlyRate = w * 4;
    else if (w <= 20) hourlyRate = 40 + (w - 10) * 2;
    else hourlyRate = 60 + (w - 20);

    const dailyRate = hourlyRate * 24;
    const deficitMl = w * 1000 * (dehydration / 100);
    const deficitHourly24 = deficitMl / 24;
    const hourlyWithDeficit = hourlyRate + deficitHourly24;
    const first8h = hourlyRate + deficitMl / 2 / 8;
    const next16h = hourlyRate + deficitMl / 2 / 16;

    return { hourlyRate, dailyRate, deficitMl, deficitHourly24, hourlyWithDeficit, first8h, next16h };
  }, [maintenanceWeight, dehydrationPercent]);

  const infusionRateResult = useMemo(() => {
    const dose = toNumber(infusionDose);
    const w = toNumber(infusionWeightKg);
    const drug = toNumber(infusionDrugMg);
    const vol = toNumber(infusionVolumeMl);
    if (!isPositive(dose) || !isPositive(w) || !isPositive(drug) || !isPositive(vol)) return null;

    const doseMgPerKgMin = rateUnitToMgPerKgMin(dose, infusionUnit);
    const requiredMgPerMin = doseMgPerKgMin * w;
    const concentrationMgPerMl = drug / vol;
    const mlPerHour = (requiredMgPerMin / concentrationMgPerMl) * 60;

    return {
      mlPerHour,
      concentrationMgPerMl,
      requiredMgPerHour: requiredMgPerMin * 60,
    };
  }, [infusionDose, infusionWeightKg, infusionDrugMg, infusionVolumeMl, infusionUnit]);

  const rateConverterResult = useMemo(() => {
    const value = toNumber(converterValue);
    if (!isPositive(value) || converterMode !== "rate") return null;
    const base = rateUnitToMgPerKgMin(value, converterRateUnit);
    return {
      "mcg/kg/min": mgPerKgMinToUnit(base, "mcg/kg/min"),
      "mg/kg/min": mgPerKgMinToUnit(base, "mg/kg/min"),
      "mcg/kg/hr": mgPerKgMinToUnit(base, "mcg/kg/hr"),
      "mg/kg/hr": mgPerKgMinToUnit(base, "mg/kg/hr"),
    };
  }, [converterMode, converterRateUnit, converterValue]);

  const doseConverterResult = useMemo(() => {
    const value = toNumber(converterValue);
    if (!isPositive(value) || converterMode !== "dose") return null;
    const mgPerKg = converterDoseUnit === "mg/kg" ? value : value / 1000;
    return {
      "mg/kg": mgPerKg,
      "mcg/kg": mgPerKg * 1000,
    };
  }, [converterMode, converterDoseUnit, converterValue]);

  const alligationResult = useMemo(() => {
    const total = toNumber(totalVolume);
    if (!highFluid || !lowFluid || !targetFluid || !isPositive(total)) {
      return null;
    }

    const solved = solveAlligationRatio(highFluid, lowFluid, targetFluid);
    if (solved.ratioA === null) return null;

    const sourceAVol = total * solved.ratioA;
    const sourceBVol = total - sourceAVol;

    return { sourceAVol, sourceBVol };
  }, [highFluid, lowFluid, targetFluid, totalVolume]);

  const alligationHelpText = useMemo(() => {
    const total = toNumber(totalVolume);

    if (!highFluid || !lowFluid || !targetFluid || !isPositive(total)) {
      return "Required: target fluid, solution A, solution B, and total volume.";
    }

    if (highFluid.key === lowFluid.key) {
      return "Choose two different source solutions.";
    }

    const solved = solveAlligationRatio(highFluid, lowFluid, targetFluid);
    if (solved.ratioA === null) return solved.error;

    return "All required inputs are valid.";
  }, [highFluid, lowFluid, targetFluid, totalVolume]);

  const dripRateResult = useMemo(() => {
    const volume = toNumber(dripVolume);
    const hours = toNumber(dripHours);
    const factor = toNumber(dropFactor);
    if (!isPositive(volume) || !isPositive(hours) || !isPositive(factor)) return null;
    return (volume * factor) / (hours * 60);
  }, [dripVolume, dripHours, dropFactor]);

  const youngFormulaResult = useMemo(() => {
    const adult = toNumber(adultDoseYoung);
    const childAge = toNumber(youngAge);
    if (!isPositive(adult) || !isPositive(childAge)) return null;
    return (childAge / (childAge + 12)) * adult;
  }, [adultDoseYoung, youngAge]);

  const clarkFormulaResult = useMemo(() => {
    const adult = toNumber(adultDoseClark);
    const childWeight = toNumber(clarkWeightKg);
    if (!isPositive(adult) || !isPositive(childWeight)) return null;
    const weightLb = childWeight * 2.20462;
    return (weightLb / 150) * adult;
  }, [adultDoseClark, clarkWeightKg]);

  function applyPreset(presetKey: string) {
    setPreset(presetKey);
    const chosen = infusionPresets.find((item) => item.key === presetKey);
    if (!chosen) return;
    setInfusionDrugMg(chosen.drugMg);
    setInfusionVolumeMl(chosen.volumeMl);
    setInfusionUnit(chosen.unit);
  }

  function applyHighFluid(fluidKey: string) {
    setHighFluidKey(fluidKey);
  }

  function applyLowFluid(fluidKey: string) {
    setLowFluidKey(fluidKey);
  }

  function applyTargetFluid(fluidKey: string) {
    setTargetFluidKey(fluidKey);

    const target = fluidOptions.find((item) => item.key === fluidKey);
    const defaultPair = pickSourcePairForTarget(target, mixableFluidOptions);
    if (defaultPair) {
      setHighFluidKey(defaultPair.sourceAKey);
      setLowFluidKey(defaultPair.sourceBKey);
    }
  }

  return (
    <main
      data-theme={theme}
      className={`min-h-screen transition-colors duration-500 ${
        isDark
          ? "bg-slate-950 text-slate-100 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.14),transparent_55%)]"
          : "bg-slate-50 text-slate-900 bg-[radial-gradient(circle_at_top,rgba(14,116,144,0.12),transparent_55%)]"
      }`}
    >
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14">
        <header
          className={`space-y-5 rounded-2xl border p-5 backdrop-blur-xl sm:p-6 ${
            isDark ? "border-white/10 bg-white/5" : "border-white/60 bg-white/70"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className={`text-4xl font-semibold tracking-tight sm:text-5xl ${isDark ? "text-white" : "text-slate-900"}`}>
                MedCalc Desk
              </h1>
              <p className={`mt-2 text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>Creator: Ayaz Ahmed</p>
            </div>
            <button
              type="button"
              onClick={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
              className={`relative inline-flex h-10 w-24 items-center rounded-full border px-1 transition-all duration-300 ${
                isDark ? "border-white/15 bg-slate-900 text-slate-100" : "border-slate-300 bg-white text-slate-700"
              }`}
            >
              <span
                className={`absolute h-8 w-11 rounded-full transition-transform duration-300 ${
                  isDark ? "translate-x-12 bg-cyan-400" : "translate-x-0 bg-slate-200"
                }`}
              />
              <span className="relative z-10 flex w-full justify-between px-2 text-xs font-semibold">
                <span>Light</span>
                <span>Dark</span>
              </span>
            </button>
          </div>

          <p className={`max-w-3xl ${isDark ? "text-slate-300" : "text-slate-600"}`}>
            Section-wise dynamic calculators for general care, labs, pharmacy dosing, and pediatrics. Every output updates
            instantly while typing.
          </p>
        </header>

        <div className={`mt-8 border-b pb-4 ${isDark ? "border-white/10" : "border-slate-200"}`}>
          <div className="flex flex-wrap gap-2">
            {sectionOrder.map((group) => {
              const active = section === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSection(group)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium backdrop-blur-lg transition ${
                    active
                      ? isDark
                        ? "bg-cyan-300/90 text-slate-950"
                        : "bg-cyan-600 text-white"
                      : isDark
                        ? "border border-white/10 text-slate-300 hover:bg-white/10"
                        : "border border-white/70 bg-white/70 text-slate-700 hover:bg-white"
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <div className={`max-w-md rounded-xl border p-3 backdrop-blur-xl ${isDark ? "border-white/10 bg-white/5" : "border-white/70 bg-white/70"}`}>
            <SelectField
              label={`${section} Calculators`}
              value={activeCalc}
              onChange={(value) => setActiveCalc(value as CalculatorKey)}
              isDark={isDark}
            >
              {calculatorsInSection.map((item) => (
                <option key={`section-dropdown-${item.key}`} value={item.key}>
                  {item.label}
                </option>
              ))}
            </SelectField>
          </div>
        </div>

        <div
          className={`mt-6 rounded-2xl border p-6 backdrop-blur-2xl transition-all duration-500 ${
            isDark ? "border-white/10 bg-white/5" : "border-white/70 bg-white/75"
          }`}
        >
          {activeCalc === "bmi" && (
            <CalcLayout title="Body Mass Index (BMI)" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField label="Weight" unit="kg" value={weightKg} onChange={setWeightKg} isDark={isDark} />
                <InputField label="Height" unit="cm" value={heightCm} onChange={setHeightCm} isDark={isDark} />
              </div>
              <ResultBox
                label="BMI"
                value={formatResult(bmiResult?.value)}
                description={bmiResult ? bmiResult.category : "Enter valid positive values"}
                isDark={isDark}
              />
            </CalcLayout>
          )}

          {activeCalc === "bsa" && (
            <CalcLayout title="Body Surface Area (Mosteller)" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField label="Weight" unit="kg" value={weightKg} onChange={setWeightKg} isDark={isDark} />
                <InputField label="Height" unit="cm" value={heightCm} onChange={setHeightCm} isDark={isDark} />
              </div>
              <ResultBox label="BSA" value={formatResult(bsaResult)} description="m2" isDark={isDark} />
            </CalcLayout>
          )}

          {activeCalc === "map" && (
            <CalcLayout title="Mean Arterial Pressure (MAP)" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField label="Systolic BP" unit="mmHg" value={sbp} onChange={setSbp} isDark={isDark} />
                <InputField label="Diastolic BP" unit="mmHg" value={dbp} onChange={setDbp} isDark={isDark} />
              </div>
              <ResultBox label="MAP" value={formatResult(mapResult)} description="mmHg" isDark={isDark} />
            </CalcLayout>
          )}

          {activeCalc === "qtc" && (
            <CalcLayout title="QTc (Bazett)" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField label="QT Interval" unit="ms" value={qtMs} onChange={setQtMs} isDark={isDark} />
                <InputField label="Heart Rate" unit="bpm" value={heartRate} onChange={setHeartRate} isDark={isDark} />
              </div>
              <ResultBox label="QTc" value={formatResult(qtcResult)} description="ms" isDark={isDark} />
            </CalcLayout>
          )}

          {activeCalc === "egfr" && (
            <CalcLayout title="eGFR (CKD-EPI 2021)" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-3">
                <InputField
                  label="Serum Creatinine"
                  unit="mg/dL"
                  value={serumCreatinine}
                  onChange={setSerumCreatinine}
                  isDark={isDark}
                />
                <InputField label="Age" unit="years" value={ageYears} onChange={setAgeYears} isDark={isDark} />
                <SelectField label="Sex" value={sex} onChange={(value) => setSex(value as Sex)} isDark={isDark}>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </SelectField>
              </div>
              <ResultBox
                label="Estimated GFR"
                value={formatResult(egfrResult)}
                description="mL/min/1.73m2"
                isDark={isDark}
              />
            </CalcLayout>
          )}

          {activeCalc === "crcl" && (
            <CalcLayout title="Creatinine Clearance (Cockcroft-Gault)" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-4">
                <InputField label="Age" unit="years" value={ageYears} onChange={setAgeYears} isDark={isDark} />
                <InputField label="Weight" unit="kg" value={weightKg} onChange={setWeightKg} isDark={isDark} />
                <InputField
                  label="Serum Creatinine"
                  unit="mg/dL"
                  value={serumCreatinine}
                  onChange={setSerumCreatinine}
                  isDark={isDark}
                />
                <SelectField label="Sex" value={sex} onChange={(value) => setSex(value as Sex)} isDark={isDark}>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </SelectField>
              </div>
              <ResultBox label="CrCl" value={formatResult(crclResult)} description="mL/min" isDark={isDark} />
            </CalcLayout>
          )}

          {activeCalc === "anionGap" && (
            <CalcLayout title="Anion Gap" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-3">
                <InputField label="Sodium" unit="mEq/L" value={sodium} onChange={setSodium} isDark={isDark} />
                <InputField label="Chloride" unit="mEq/L" value={chloride} onChange={setChloride} isDark={isDark} />
                <InputField label="Bicarbonate" unit="mEq/L" value={bicarb} onChange={setBicarb} isDark={isDark} />
              </div>
              <ResultBox
                label="Anion Gap"
                value={formatResult(anionGapResult)}
                description="mEq/L"
                isDark={isDark}
              />
            </CalcLayout>
          )}

          {activeCalc === "correctedSodium" && (
            <CalcLayout title="Corrected Sodium (Hyperglycemia)" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Measured Sodium"
                  unit="mEq/L"
                  value={measuredSodium}
                  onChange={setMeasuredSodium}
                  isDark={isDark}
                />
                <InputField label="Glucose" unit="mg/dL" value={glucose} onChange={setGlucose} isDark={isDark} />
              </div>
              <ResultBox
                label="Corrected Sodium"
                value={formatResult(correctedSodiumResult)}
                description="mEq/L"
                isDark={isDark}
              />
            </CalcLayout>
          )}

          {activeCalc === "correctedCalcium" && (
            <CalcLayout title="Corrected Calcium" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Total Calcium"
                  unit="mg/dL"
                  value={totalCalcium}
                  onChange={setTotalCalcium}
                  isDark={isDark}
                />
                <InputField label="Albumin" unit="g/dL" value={albumin} onChange={setAlbumin} isDark={isDark} />
              </div>
              <ResultBox
                label="Corrected Calcium"
                value={formatResult(correctedCalciumResult)}
                description="mg/dL"
                isDark={isDark}
              />
            </CalcLayout>
          )}

          {activeCalc === "osmGap" && (
            <CalcLayout title="Serum Osmolality and Osm Gap" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <InputField label="Sodium" unit="mEq/L" value={sodium} onChange={setSodium} isDark={isDark} />
                <InputField label="Glucose" unit="mg/dL" value={glucose} onChange={setGlucose} isDark={isDark} />
                <InputField label="BUN" unit="mg/dL" value={bun} onChange={setBun} isDark={isDark} />
                <InputField
                  label="Measured Osmolality"
                  unit="mOsm/kg"
                  value={measuredOsm}
                  onChange={setMeasuredOsm}
                  isDark={isDark}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <ResultBox
                  label="Calculated Osmolality"
                  value={formatResult(osmGapResult?.calculated)}
                  description="mOsm/kg"
                  isDark={isDark}
                />
                <ResultBox
                  label="Osm Gap"
                  value={formatResult(osmGapResult?.gap)}
                  description="mOsm/kg"
                  isDark={isDark}
                />
              </div>
            </CalcLayout>
          )}

          {activeCalc === "potassiumDeficit" && (
            <CalcLayout title="Potassium Deficit (Estimated)" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-3">
                <InputField
                  label="Current Potassium"
                  unit="mEq/L"
                  value={serumPotassium}
                  onChange={setSerumPotassium}
                  isDark={isDark}
                />
                <InputField
                  label="Target Potassium"
                  unit="mEq/L"
                  value={targetPotassium}
                  onChange={setTargetPotassium}
                  isDark={isDark}
                />
                <InputField label="Weight" unit="kg" value={weightKg} onChange={setWeightKg} isDark={isDark} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <ResultBox
                  label="Potassium Increase Needed"
                  value={formatResult(potassiumDeficitResult?.increaseNeeded)}
                  description="mEq/L"
                  isDark={isDark}
                />
                <ResultBox
                  label="Estimated Total Deficit"
                  value={formatResult(potassiumDeficitResult?.deficit)}
                  description="mEq"
                  isDark={isDark}
                />
              </div>
            </CalcLayout>
          )}

          {activeCalc === "maintenance" && (
            <CalcLayout title="Maintenance IV Fluids (4-2-1 + Dehydration)" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Patient Weight"
                  unit="kg"
                  value={maintenanceWeight}
                  onChange={setMaintenanceWeight}
                  isDark={isDark}
                />
                <InputField
                  label="Estimated Dehydration"
                  unit="%"
                  value={dehydrationPercent}
                  onChange={setDehydrationPercent}
                  isDark={isDark}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <ResultBox
                  label="Base Maintenance Hourly"
                  value={formatResult(maintenanceResult?.hourlyRate)}
                  description="mL/hr"
                  isDark={isDark}
                />
                <ResultBox
                  label="24h Maintenance"
                  value={formatResult(maintenanceResult?.dailyRate)}
                  description="mL/day"
                  isDark={isDark}
                />
                <ResultBox
                  label="Fluid Deficit"
                  value={formatResult(maintenanceResult?.deficitMl)}
                  description="mL"
                  isDark={isDark}
                />
                <ResultBox
                  label="Deficit Replacement (24h avg)"
                  value={formatResult(maintenanceResult?.deficitHourly24)}
                  description="mL/hr"
                  isDark={isDark}
                />
                <ResultBox
                  label="Total Hourly (Base + Deficit)"
                  value={formatResult(maintenanceResult?.hourlyWithDeficit)}
                  description="mL/hr"
                  isDark={isDark}
                />
                <ResultBox
                  label="First 8h Suggested Rate"
                  value={formatResult(maintenanceResult?.first8h)}
                  description="mL/hr"
                  isDark={isDark}
                />
                <ResultBox
                  label="Next 16h Suggested Rate"
                  value={formatResult(maintenanceResult?.next16h)}
                  description="mL/hr"
                  isDark={isDark}
                />
              </div>
            </CalcLayout>
          )}

          {activeCalc === "infusionRate" && (
            <CalcLayout title="Weight-Based Infusion (Drug Presets + Unit Switch)" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <SelectField label="Drug Preset" value={preset} onChange={applyPreset} isDark={isDark}>
                  {infusionPresets.map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.name}
                    </option>
                  ))}
                </SelectField>
                <InputField label="Dose" unit={infusionUnit} value={infusionDose} onChange={setInfusionDose} isDark={isDark} />
                <InputField
                  label="Patient Weight"
                  unit="kg"
                  value={infusionWeightKg}
                  onChange={setInfusionWeightKg}
                  isDark={isDark}
                />
                <InputField label="Drug in Bag" unit="mg" value={infusionDrugMg} onChange={setInfusionDrugMg} isDark={isDark} />
                <InputField
                  label="Bag Volume"
                  unit="mL"
                  value={infusionVolumeMl}
                  onChange={setInfusionVolumeMl}
                  isDark={isDark}
                />
              </div>
              <div className="grid gap-4 sm:max-w-sm">
                <SelectField label="Dose Unit" value={infusionUnit} onChange={(value) => setInfusionUnit(value as RateUnit)} isDark={isDark}>
                  <option value="mcg/kg/min">mcg/kg/min</option>
                  <option value="mg/kg/min">mg/kg/min</option>
                  <option value="mcg/kg/hr">mcg/kg/hr</option>
                  <option value="mg/kg/hr">mg/kg/hr</option>
                </SelectField>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <ResultBox
                  label="Infusion Rate"
                  value={formatResult(infusionRateResult?.mlPerHour)}
                  description="mL/hr"
                  isDark={isDark}
                />
                <ResultBox
                  label="Concentration"
                  value={formatResult(infusionRateResult?.concentrationMgPerMl)}
                  description="mg/mL"
                  isDark={isDark}
                />
                <ResultBox
                  label="Delivered Drug"
                  value={formatResult(infusionRateResult?.requiredMgPerHour)}
                  description="mg/hr"
                  isDark={isDark}
                />
              </div>
            </CalcLayout>
          )}

          {activeCalc === "doseUnitConverter" && (
            <CalcLayout title="Dose Unit Converter" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-3">
                <SelectField
                  label="Converter Type"
                  value={converterMode}
                  onChange={(value) => setConverterMode(value as "rate" | "dose")}
                  isDark={isDark}
                >
                  <option value="rate">Rate units</option>
                  <option value="dose">Weight dose units</option>
                </SelectField>
                <InputField
                  label="Input Value"
                  unit={converterMode === "rate" ? converterRateUnit : converterDoseUnit}
                  value={converterValue}
                  onChange={setConverterValue}
                  isDark={isDark}
                />
                {converterMode === "rate" ? (
                  <SelectField
                    label="From Unit"
                    value={converterRateUnit}
                    onChange={(value) => setConverterRateUnit(value as RateUnit)}
                    isDark={isDark}
                  >
                    <option value="mcg/kg/min">mcg/kg/min</option>
                    <option value="mg/kg/min">mg/kg/min</option>
                    <option value="mcg/kg/hr">mcg/kg/hr</option>
                    <option value="mg/kg/hr">mg/kg/hr</option>
                  </SelectField>
                ) : (
                  <SelectField
                    label="From Unit"
                    value={converterDoseUnit}
                    onChange={(value) => setConverterDoseUnit(value as DoseUnit)}
                    isDark={isDark}
                  >
                    <option value="mcg/kg">mcg/kg</option>
                    <option value="mg/kg">mg/kg</option>
                  </SelectField>
                )}
              </div>

              {converterMode === "rate" && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <ResultBox
                    label="mcg/kg/min"
                    value={formatResult(rateConverterResult?.["mcg/kg/min"])}
                    description="rate"
                    isDark={isDark}
                  />
                  <ResultBox
                    label="mg/kg/min"
                    value={formatResult(rateConverterResult?.["mg/kg/min"])}
                    description="rate"
                    isDark={isDark}
                  />
                  <ResultBox
                    label="mcg/kg/hr"
                    value={formatResult(rateConverterResult?.["mcg/kg/hr"])}
                    description="rate"
                    isDark={isDark}
                  />
                  <ResultBox
                    label="mg/kg/hr"
                    value={formatResult(rateConverterResult?.["mg/kg/hr"])}
                    description="rate"
                    isDark={isDark}
                  />
                </div>
              )}

              {converterMode === "dose" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <ResultBox
                    label="mg/kg"
                    value={formatResult(doseConverterResult?.["mg/kg"])}
                    description="weight dose"
                    isDark={isDark}
                  />
                  <ResultBox
                    label="mcg/kg"
                    value={formatResult(doseConverterResult?.["mcg/kg"])}
                    description="weight dose"
                    isDark={isDark}
                  />
                </div>
              )}
            </CalcLayout>
          )}

          {activeCalc === "alligation" && (
            <CalcLayout title="Alligation Fluid Mixer" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <SelectField label="Required Solution" value={targetFluidKey} onChange={applyTargetFluid} isDark={isDark}>
                  {mixableFluidOptions.map((option) => (
                    <option key={`target-${option.key}`} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </SelectField>
                <InputField label="Total Volume" unit="mL" value={totalVolume} onChange={setTotalVolume} isDark={isDark} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField label="Solution A" value={highFluidKey} onChange={applyHighFluid} isDark={isDark}>
                  {solutionAOptions.map((option) => (
                    <option key={`high-${option.key}`} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </SelectField>
                <SelectField label="Solution B" value={lowFluidKey} onChange={applyLowFluid} isDark={isDark}>
                  {solutionBOptions.map((option) => (
                    <option key={`low-${option.key}`} value={option.key}>
                      {option.label}
                    </option>
                  ))}
                </SelectField>
              </div>

              <p className={`text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                Required inputs: source fluid A, source fluid B, required solution, and total volume.
              </p>
              <p className={`text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                {alligationResult
                  ? `Mix ${formatResult(alligationResult.sourceAVol)} mL of ${highFluidLabel} with ${formatResult(alligationResult.sourceBVol)} mL of ${lowFluidLabel}.`
                  : alligationHelpText}
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                <ResultBox
                  label={`Use ${highFluidLabel}`}
                  value={formatResult(alligationResult?.sourceAVol)}
                  description="mL"
                  isDark={isDark}
                />
                <ResultBox
                  label={`Use ${lowFluidLabel}`}
                  value={formatResult(alligationResult?.sourceBVol)}
                  description="mL"
                  isDark={isDark}
                />
              </div>
            </CalcLayout>
          )}

          {activeCalc === "dripRate" && (
            <CalcLayout title="IV Drip Rate" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-3">
                <InputField label="Volume" unit="mL" value={dripVolume} onChange={setDripVolume} isDark={isDark} />
                <InputField label="Time" unit="hours" value={dripHours} onChange={setDripHours} isDark={isDark} />
                <InputField
                  label="Drop Factor"
                  unit="gtt/mL"
                  value={dropFactor}
                  onChange={setDropFactor}
                  isDark={isDark}
                />
              </div>
              <ResultBox
                label="Drip Rate"
                value={formatResult(dripRateResult)}
                description="gtt/min"
                isDark={isDark}
              />
            </CalcLayout>
          )}

          {activeCalc === "youngFormula" && (
            <CalcLayout title="Young Formula" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Adult Dose"
                  unit="mg"
                  value={adultDoseYoung}
                  onChange={setAdultDoseYoung}
                  isDark={isDark}
                />
                <InputField label="Child Age" unit="years" value={youngAge} onChange={setYoungAge} isDark={isDark} />
              </div>
              <ResultBox
                label="Estimated Child Dose"
                value={formatResult(youngFormulaResult)}
                description="mg"
                isDark={isDark}
              />
            </CalcLayout>
          )}

          {activeCalc === "clarkFormula" && (
            <CalcLayout title="Clark Formula" isDark={isDark}>
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  label="Adult Dose"
                  unit="mg"
                  value={adultDoseClark}
                  onChange={setAdultDoseClark}
                  isDark={isDark}
                />
                <InputField
                  label="Child Weight"
                  unit="kg"
                  value={clarkWeightKg}
                  onChange={setClarkWeightKg}
                  isDark={isDark}
                />
              </div>
              <ResultBox
                label="Estimated Child Dose"
                value={formatResult(clarkFormulaResult)}
                description="mg"
                isDark={isDark}
              />
            </CalcLayout>
          )}
        </div>

        <section
          className={`mt-8 rounded-xl border p-5 backdrop-blur-xl ${
            isDark ? "border-white/10 bg-white/5" : "border-white/70 bg-white/70"
          }`}
        >
          <h3 className={`text-lg font-semibold ${isDark ? "text-cyan-200" : "text-cyan-700"}`}>Clinical Notice</h3>
          <p className={`mt-2 text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>
            These calculators are for educational support only. Always verify with institutional policy, full patient context,
            and supervising clinicians.
          </p>
        </section>
      </section>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        main[data-theme='dark'] select option { background-color: #0f172a; color: #f1f5f9; }
        main[data-theme='light'] select option { background-color: #ffffff; color: #0f172a; }
      `}</style>
    </main>
  );
}

type CalcLayoutProps = {
  title: string;
  isDark: boolean;
  children: ReactNode;
};

function CalcLayout({ title, isDark, children }: CalcLayoutProps) {
  return (
    <div className="space-y-6 animate-[fadeIn_280ms_ease-out]">
      <h2 className={`text-2xl font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>{title}</h2>
      {children}
    </div>
  );
}

type InputFieldProps = {
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  isDark: boolean;
};

function InputField({ label, unit, value, onChange, isDark }: InputFieldProps) {
  return (
    <div className="space-y-2">
      <label className={`text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>
        {label} <span className={isDark ? "text-slate-500" : "text-slate-400"}>({unit})</span>
      </label>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        inputMode="decimal"
        className={`w-full rounded-xl border px-3 py-2.5 outline-none ring-cyan-400 backdrop-blur-md transition focus:ring-2 ${
          isDark
            ? "border-white/20 bg-white/5 text-slate-100 placeholder:text-slate-500"
            : "border-white/80 bg-white/80 text-slate-900 placeholder:text-slate-400"
        }`}
      />
    </div>
  );
}

type SelectFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isDark: boolean;
  children: ReactNode;
};

function SelectField({ label, value, onChange, isDark, children }: SelectFieldProps) {
  return (
    <div className="space-y-2">
      <label className={`text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>{label}</label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={{ colorScheme: isDark ? "dark" : "light" }}
        className={`w-full appearance-none rounded-xl border px-3 py-2.5 outline-none ring-cyan-400 backdrop-blur-md transition focus:ring-2 ${
          isDark ? "border-white/20 bg-slate-900/80 text-slate-100" : "border-white/80 bg-white/80 text-slate-900"
        }`}
      >
        {children}
      </select>
    </div>
  );
}

type ResultBoxProps = {
  label: string;
  value: string;
  description: string;
  isDark: boolean;
};

function ResultBox({ label, value, description, isDark }: ResultBoxProps) {
  return (
    <div
      className={`rounded-xl border p-4 backdrop-blur-xl transition-all duration-300 ${
        isDark
          ? "border-cyan-300/25 bg-cyan-500/10 hover:border-cyan-300/45"
          : "border-cyan-200/90 bg-cyan-50/80 hover:border-cyan-300"
      }`}
    >
      <p className={`text-sm uppercase tracking-wide ${isDark ? "text-cyan-200" : "text-cyan-700"}`}>{label}</p>
      <p className={`mt-1 text-4xl font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>{value}</p>
      <p className={`mt-2 text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>{description}</p>
    </div>
  );
}