export const KG_TO_LBS = 2.20462;

export function toDisplay(weightKg: number, unit: "kg" | "lbs"): number {
  if (unit === "lbs") return Math.round(weightKg * KG_TO_LBS * 10) / 10;
  return Math.round(weightKg * 10) / 10;
}

export function toKg(value: number, unit: "kg" | "lbs"): number {
  if (unit === "lbs") return value / KG_TO_LBS;
  return value;
}

export function unitLabel(unit: "kg" | "lbs"): string {
  return unit;
}

export function calcBmi(weightKg: number, heightCm: number | null | undefined): number | null {
  if (!heightCm || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export function bmiCategory(bmi: number | null): string {
  if (bmi === null) return "—";
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

export function bmiColor(bmi: number | null): string {
  if (bmi === null) return "text-muted-foreground";
  if (bmi < 18.5) return "text-blue-500";
  if (bmi < 25) return "text-green-500";
  if (bmi < 30) return "text-amber-500";
  return "text-red-500";
}
