import { useState } from "react";
import { Alert, ScrollView, Switch, Text, TextInput, View } from "react-native";
import { applyReminders } from "../notifications";
import { MEAL_LABEL, ReminderTime, Reminders } from "../storage";
import { Button, C, Card, s } from "../ui";

const fmt = (t: ReminderTime) => `${String(t.hour).padStart(2, "0")}:${String(t.minute).padStart(2, "0")}`;
function parse(v: string): ReminderTime | null {
  const m = v.trim().match(/^(\d{1,2}):?(\d{2})$/);
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  return hour < 24 && minute < 60 ? { hour, minute } : null;
}

const KEYS = ["breakfast", "lunch", "dinner"] as const;

export default function RemindersScreen({
  value,
  onSave,
}: {
  value: Reminders;
  onSave: (r: Reminders) => void;
}) {
  const [enabled, setEnabled] = useState(value.enabled);
  const [times, setTimes] = useState<Record<(typeof KEYS)[number], string>>({
    breakfast: fmt(value.breakfast),
    lunch: fmt(value.lunch),
    dinner: fmt(value.dinner),
  });

  const save = async () => {
    const parsed = KEYS.map((k) => parse(times[k]));
    if (parsed.some((p) => !p)) {
      Alert.alert("시간 형식 오류", "08:00 처럼 입력해주세요.");
      return;
    }
    const next: Reminders = {
      enabled,
      breakfast: parsed[0]!,
      lunch: parsed[1]!,
      dinner: parsed[2]!,
    };
    const ok = await applyReminders(next);
    if (!ok) {
      Alert.alert("알림 권한이 꺼져 있어요", "설정에서 알림을 허용해주세요.");
      return;
    }
    onSave(next);
    Alert.alert("저장됨", enabled ? "매일 식사 시간에 알려드릴게요." : "알림을 껐어요.");
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Card>
        <View style={s.row}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: C.text }}>식사 알림</Text>
          <Switch value={enabled} onValueChange={setEnabled} trackColor={{ true: C.primary }} />
        </View>
      </Card>
      <Card title="알림 시간">
        {KEYS.map((k) => (
          <View key={k} style={[s.row, { marginBottom: 10 }]}>
            <Text style={s.text}>{MEAL_LABEL[k]}</Text>
            <TextInput
              style={[s.input, { width: 100, textAlign: "center", opacity: enabled ? 1 : 0.5 }]}
              editable={enabled}
              value={times[k]}
              keyboardType="numbers-and-punctuation"
              onChangeText={(v) => setTimes((p) => ({ ...p, [k]: v }))}
            />
          </View>
        ))}
      </Card>
      <Button label="저장" onPress={save} />
    </ScrollView>
  );
}
