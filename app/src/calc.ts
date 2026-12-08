export type Sex = "male" | "female";
export type Activity = "sedentary" | "light" | "moderate" | "active";

export interface Profile {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  loseKg: number; // 감량 목표 (kg)
  weeks: number; // 기간 (주)
}

export const ACTIVITY_LABEL: Record<Activity, string> = {
  sedentary: "거의 안 움직임",
  light: "가벼운 운동 (주 1~3회)",
  moderate: "보통 운동 (주 3~5회)",
  active: "격한 운동 (주 6~7회)",
};

const ACTIVITY_FACTOR: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
};

const KCAL_PER_KG_FAT = 7700;
const MAX_DAILY_DEFICIT = 1000;

export interface Plan {
  bmr: number;
  tdee: number;
  targetKcal: number;
  dailyDeficit: number;
  weeklyLossKg: number;
  macros: { protein: number; fat: number; carbs: number };
  perMeal: { breakfast: number; lunch: number; dinner: number };
  warnings: string[];
}

/** Mifflin-St Jeor 기초대사량 */
export function bmr(p: Pick<Profile, "sex" | "age" | "heightCm" | "weightKg">): number {
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  return p.sex === "male" ? base + 5 : base - 161;
}

export function makePlan(p: Profile): Plan {
  const warnings: string[] = [];
  const b = bmr(p);
  const tdee = b * ACTIVITY_FACTOR[p.activity];
  const days = Math.max(1, p.weeks * 7);

  const requested = p.loseKg > 0 ? (p.loseKg * KCAL_PER_KG_FAT) / days : 0;
  const floor = p.sex === "male" ? 1500 : 1200;
  // 하루 적자 상한 + 최소 섭취량 하한 적용
  const deficit = Math.max(0, Math.min(requested, MAX_DAILY_DEFICIT, tdee - floor));
  const target = tdee - deficit;

  if (requested > deficit + 1) {
    const reasons: string[] = [];
    if (requested > MAX_DAILY_DEFICIT) reasons.push(`하루 적자 최대 ${MAX_DAILY_DEFICIT}kcal`);
    if (tdee - requested < floor) reasons.push(`최소 섭취량 ${floor}kcal`);
    const realWeeks = deficit >= 150 ? Math.ceil((p.loseKg * KCAL_PER_KG_FAT) / deficit / 7) : null;
    warnings.push(
      `목표 속도가 너무 빨라요 (${reasons.join(", ")} 기준 적용). ` +
        (realWeeks ? `현실적인 기간은 약 ${realWeeks}주예요.` : "식단만으로는 감량이 어려워요. 활동량을 늘려보세요."),
    );
  }

  const weeklyLossKg = (deficit * 7) / KCAL_PER_KG_FAT;
  if (weeklyLossKg > p.weightKg * 0.01) {
    warnings.push("주당 체중의 1% 이상 감량은 근손실 위험이 있어요.");
  }

  // 단백질 1.6g/kg, 지방 25%, 나머지 탄수화물
  const protein = Math.round(p.weightKg * 1.6);
  const fat = Math.round((target * 0.25) / 9);
  const carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4));

  const t = Math.round(target);
  return {
    bmr: Math.round(b),
    tdee: Math.round(tdee),
    targetKcal: t,
    dailyDeficit: Math.round(deficit),
    weeklyLossKg: Math.round(weeklyLossKg * 100) / 100,
    macros: { protein, fat, carbs },
    perMeal: {
      breakfast: Math.round(t * 0.3),
      lunch: Math.round(t * 0.4),
      dinner: Math.round(t * 0.3),
    },
    warnings,
  };
}
