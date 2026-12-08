import { Alert, Image, Pressable, ScrollView, Text, View } from "react-native";
import type { Plan } from "../calc";
import { MEAL_LABEL, Meal, MealType, mealKcal, today } from "../storage";
import { C, Card, ProgressBar, s } from "../ui";

const ORDER: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

export default function TodayScreen({
  plan,
  meals,
  onDelete,
}: {
  plan: Plan | null;
  meals: Meal[];
  onDelete: (id: string) => void;
}) {
  const todays = meals.filter((m) => m.date === today());
  const eaten = todays.reduce((sum, m) => sum + mealKcal(m), 0);
  const macro = todays
    .flatMap((m) => m.items)
    .reduce(
      (a, i) => ({ c: a.c + i.carbs_g, p: a.p + i.protein_g, f: a.f + i.fat_g }),
      { c: 0, p: 0, f: 0 },
    );
  const target = plan?.targetKcal ?? 0;
  const left = target - eaten;

  const confirmDelete = (m: Meal) =>
    Alert.alert("삭제할까요?", `${MEAL_LABEL[m.type]} ${mealKcal(m)}kcal`, [
      { text: "취소", style: "cancel" },
      { text: "삭제", style: "destructive", onPress: () => onDelete(m.id) },
    ]);

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Card>
        <Text style={s.sub}>오늘 섭취</Text>
        <Text style={s.big}>
          {Math.round(eaten)}
          <Text style={s.sub}> / {target || "—"} kcal</Text>
        </Text>
        {plan ? (
          <>
            <ProgressBar value={eaten} max={target} />
            <Text style={{ color: left >= 0 ? C.primary : C.danger, fontWeight: "600" }}>
              {left >= 0 ? `${Math.round(left)}kcal 더 먹을 수 있어요` : `${Math.round(-left)}kcal 초과했어요`}
            </Text>
            <Text style={[s.sub, { marginTop: 6 }]}>
              탄 {Math.round(macro.c)}/{plan.macros.carbs}g · 단 {Math.round(macro.p)}/{plan.macros.protein}g · 지{" "}
              {Math.round(macro.f)}/{plan.macros.fat}g
            </Text>
          </>
        ) : (
          <Text style={[s.sub, { marginTop: 6 }]}>'목표' 탭에서 체중과 감량 목표를 먼저 입력하세요.</Text>
        )}
      </Card>

      {ORDER.map((type) => {
        const list = todays.filter((m) => m.type === type);
        const kcal = list.reduce((sum, m) => sum + mealKcal(m), 0);
        const goal = type !== "snack" && plan ? plan.perMeal[type] : null;
        return (
          <Card key={type}>
            <View style={s.row}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: C.text }}>{MEAL_LABEL[type]}</Text>
              <Text style={s.sub}>
                {Math.round(kcal)}
                {goal ? ` / ${goal}` : ""} kcal
              </Text>
            </View>
            {list.length === 0 && <Text style={[s.sub, { marginTop: 6 }]}>아직 기록 없음</Text>}
            {list.map((m) => (
              <Pressable key={m.id} onLongPress={() => confirmDelete(m)} style={{ flexDirection: "row", marginTop: 10 }}>
                {m.photoUri ? (
                  <Image source={{ uri: m.photoUri }} style={{ width: 52, height: 52, borderRadius: 8, marginRight: 10 }} />
                ) : null}
                <View style={{ flex: 1 }}>
                  {m.items.map((i, idx) => (
                    <View key={idx} style={s.row}>
                      <Text style={s.text}>
                        {i.name} <Text style={s.sub}>{i.portion}</Text>
                      </Text>
                      <Text style={s.text}>{Math.round(i.calories)}</Text>
                    </View>
                  ))}
                </View>
              </Pressable>
            ))}
          </Card>
        );
      })}
      <Text style={[s.sub, { textAlign: "center" }]}>기록을 길게 누르면 삭제돼요.</Text>
    </ScrollView>
  );
}
