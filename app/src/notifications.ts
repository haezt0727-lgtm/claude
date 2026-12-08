import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { Reminders } from "./storage";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const MESSAGES = {
  breakfast: { title: "🍳 아침 먹을 시간", body: "아침 챙겨 먹고 사진으로 기록해요." },
  lunch: { title: "🍱 점심 시간", body: "점심 먹고 사진 한 장 찍어두세요." },
  dinner: { title: "🥗 저녁 시간", body: "오늘 남은 칼로리 확인하고 저녁 드세요." },
} as const;

export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("meals", {
      name: "식사 알림",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/** 기존 알림을 지우고 매일 반복 알림 3개를 다시 등록 */
export async function applyReminders(r: Reminders): Promise<boolean> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!r.enabled) return true;
  if (!(await ensurePermission())) return false;

  for (const key of ["breakfast", "lunch", "dinner"] as const) {
    await Notifications.scheduleNotificationAsync({
      content: { title: MESSAGES[key].title, body: MESSAGES[key].body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: r[key].hour,
        minute: r[key].minute,
        channelId: "meals",
      },
    });
  }
  return true;
}
