import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Profile } from "./calc";

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export const MEAL_LABEL: Record<MealType, string> = {
  breakfast: "아침",
  lunch: "점심",
  dinner: "저녁",
  snack: "간식",
};

export interface FoodItem {
  name: string;
  portion: string;
  calories: number;
  carbs_g: number;
  protein_g: number;
  fat_g: number;
}

export interface Meal {
  id: string;
  date: string; // YYYY-MM-DD
  type: MealType;
  items: FoodItem[];
  photoUri?: string;
  createdAt: number;
}

export interface ReminderTime {
  hour: number;
  minute: number;
}
export interface Reminders {
  enabled: boolean;
  breakfast: ReminderTime;
  lunch: ReminderTime;
  dinner: ReminderTime;
}
export const DEFAULT_REMINDERS: Reminders = {
  enabled: false,
  breakfast: { hour: 8, minute: 0 },
  lunch: { hour: 12, minute: 30 },
  dinner: { hour: 18, minute: 30 },
};

const K = { profile: "profile", meals: "meals", reminders: "reminders" };

async function get<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
}
const set = (key: string, v: unknown) => AsyncStorage.setItem(key, JSON.stringify(v));

export const loadProfile = () => get<Profile | null>(K.profile, null);
export const saveProfile = (p: Profile) => set(K.profile, p);
export const loadMeals = () => get<Meal[]>(K.meals, []);
export const saveMeals = (m: Meal[]) => set(K.meals, m);
export const loadReminders = () => get<Reminders>(K.reminders, DEFAULT_REMINDERS);
export const saveReminders = (r: Reminders) => set(K.reminders, r);

export function today(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const mealKcal = (m: Meal) => m.items.reduce((s, i) => s + i.calories, 0);
