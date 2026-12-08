import type { FoodItem } from "./storage";

// 개발 시: 서버를 돌리는 PC의 LAN IP. app.json 의 extra 대신 env 사용 (EXPO_PUBLIC_*)
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8787";

export interface Analysis {
  is_food: boolean;
  items: FoodItem[];
  total_calories: number;
  note: string;
}

export async function analyzePhoto(base64: string, hint?: string): Promise<Analysis> {
  const res = await fetch(`${API_URL}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image: base64, mediaType: "image/jpeg", hint: hint || undefined }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `서버 오류 (${res.status})`);
  return data as Analysis;
}
