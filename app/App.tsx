import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Profile, makePlan } from "./src/calc";
import AddMealScreen from "./src/screens/AddMealScreen";
import GoalScreen from "./src/screens/GoalScreen";
import RemindersScreen from "./src/screens/RemindersScreen";
import TodayScreen from "./src/screens/TodayScreen";
import {
  DEFAULT_REMINDERS,
  Meal,
  Reminders,
  loadMeals,
  loadProfile,
  loadReminders,
  saveMeals,
  saveProfile,
  saveReminders,
} from "./src/storage";
import { C } from "./src/ui";

type Tab = "today" | "add" | "goal" | "alarm";
const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: "today", label: "오늘", icon: "📊" },
  { key: "add", label: "기록", icon: "📷" },
  { key: "goal", label: "목표", icon: "🎯" },
  { key: "alarm", label: "알림", icon: "⏰" },
];

export default function App() {
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("today");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [reminders, setReminders] = useState<Reminders>(DEFAULT_REMINDERS);

  useEffect(() => {
    (async () => {
      const [p, m, r] = await Promise.all([loadProfile(), loadMeals(), loadReminders()]);
      setProfile(p);
      setMeals(m);
      setReminders(r);
      if (!p) setTab("goal");
      setReady(true);
    })();
  }, []);

  const plan = useMemo(() => (profile ? makePlan(profile) : null), [profile]);

  const updateMeals = (next: Meal[]) => {
    setMeals(next);
    saveMeals(next);
  };

  if (!ready) return <View style={st.root} />;

  return (
    <View style={st.root}>
      <StatusBar style="dark" />
      <View style={st.header}>
        <Text style={st.title}>{TABS.find((t) => t.key === tab)!.label}</Text>
      </View>
      <View style={{ flex: 1 }}>
        {tab === "today" && (
          <TodayScreen plan={plan} meals={meals} onDelete={(id) => updateMeals(meals.filter((m) => m.id !== id))} />
        )}
        {tab === "add" && (
          <AddMealScreen
            onSave={(m) => {
              updateMeals([...meals, m]);
              setTab("today");
            }}
          />
        )}
        {tab === "goal" && (
          <GoalScreen
            profile={profile}
            onSave={(p) => {
              setProfile(p);
              saveProfile(p);
              setTab("today");
            }}
          />
        )}
        {tab === "alarm" && (
          <RemindersScreen
            value={reminders}
            onSave={(r) => {
              setReminders(r);
              saveReminders(r);
            }}
          />
        )}
      </View>
      <View style={st.tabbar}>
        {TABS.map((t) => (
          <Pressable key={t.key} style={st.tab} onPress={() => setTab(t.key)}>
            <Text style={{ fontSize: 20 }}>{t.icon}</Text>
            <Text style={{ fontSize: 12, color: tab === t.key ? C.primary : C.sub, fontWeight: tab === t.key ? "700" : "400" }}>
              {t.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { paddingTop: 56, paddingBottom: 8, paddingHorizontal: 16 },
  title: { fontSize: 26, fontWeight: "800", color: C.text },
  tabbar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: C.line,
    backgroundColor: "#fff",
    paddingBottom: 24,
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: "center", gap: 2 },
});
