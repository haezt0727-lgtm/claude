import Constants from "expo-constants";
import type { FoodItem } from "./storage";

/**
 * 서버 주소 결정 순서
 * 1. .env 의 EXPO_PUBLIC_API_URL (배포 서버 등)
 * 2. 개발 중이면 Expo 개발 서버를 띄운 PC의 IP를 자동으로 사용 (:8787)
 */
function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv && !fromEnv.includes("localhost")) return fromEnv;
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (host) return `http://${host}:8787`;
  return fromEnv ?? "http://localhost:8787";
}

export const API_URL = resolveApiUrl();

export interface Analysis {
  is_food: boolean;
  items: FoodItem[];
  total_calories: number;
  note: string;
}

export async function analyzePhoto(base64: string, hint?: string): Promise<Analysis> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: base64, mediaType: "image/jpeg", hint: hint || undefined }),
    });
  } catch {
    throw new Error(
      `서버(${API_URL})에 연결할 수 없어요.\n· PC에서 서버가 켜져 있는지\n· 폰과 PC가 같은 Wi-Fi인지\n· Windows 방화벽에서 8787 포트를 허용했는지 확인하세요.`,
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `서버 오류 (${res.status})`);
  return data as Analysis;
}
