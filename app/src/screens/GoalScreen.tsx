import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { ACTIVITY_LABEL, Activity, Profile, Sex, makePlan } from "../calc";
import { Button, C, Card, Chips, Field, s } from "../ui";

const n = (v: string) => Number(v.replace(",", "."));

export default function GoalScreen({
  profile,
  onSave,
}: {
  profile: Profile | null;
  onSave: (p: Profile) => void;
}) {
  const [sex, setSex] = useState<Sex>(profile?.sex ?? "female");
  const [age, setAge] = useState(String(profile?.age ?? ""));
  const [height, setHeight] = useState(String(profile?.heightCm ?? ""));
  const [weight, setWeight] = useState(String(profile?.weightKg ?? ""));
  const [activity, setActivity] = useState<Activity>(profile?.activity ?? "light");
  const [lose, setLose] = useState(String(profile?.loseKg ?? ""));
  const [weeks, setWeeks] = useState(String(profile?.weeks ?? "12"));

  const draft: Profile = {
    sex,
    age: n(age),
    heightCm: n(height),
    weightKg: n(weight),
    activity,
    loseKg: n(lose) || 0,
    weeks: n(weeks) || 1,
  };
  const valid = draft.age > 0 && draft.heightCm > 0 && draft.weightKg > 0;
  const plan = valid ? makePlan(draft) : null;

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Card title="내 정보">
        <Chips
          options={[
            { value: "female", label: "여성" },
            { value: "male", label: "남성" },
          ]}
          value={sex}
          onChange={setSex}
        />
        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Field label="나이" keyboardType="number-pad" value={age} onChangeText={setAge} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="키 (cm)" keyboardType="decimal-pad" value={height} onChangeText={setHeight} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="체중 (kg)" keyboardType="decimal-pad" value={weight} onChangeText={setWeight} />
          </View>
        </View>
        <Text style={s.label}>활동량</Text>
        <Chips
          options={(Object.keys(ACTIVITY_LABEL) as Activity[]).map((a) => ({ value: a, label: ACTIVITY_LABEL[a] }))}
          value={activity}
          onChange={setActivity}
        />
      </Card>

      <Card title="감량 목표">
        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Field label="몇 kg 뺄까요?" keyboardType="decimal-pad" value={lose} onChangeText={setLose} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="기간 (주)" keyboardType="number-pad" value={weeks} onChangeText={setWeeks} />
          </View>
        </View>
      </Card>

      {plan && (
        <Card title="하루 권장 섭취량">
          <Text style={s.big}>{plan.targetKcal.toLocaleString()} kcal</Text>
          <Text style={s.sub}>
            기초대사량 {plan.bmr} · 유지 칼로리 {plan.tdee} · 하루 -{plan.dailyDeficit}kcal
          </Text>
          <Text style={[s.sub, { marginTop: 4 }]}>예상 감량 속도: 주 {plan.weeklyLossKg}kg</Text>

          <View style={[s.row, { marginTop: 12 }]}>
            <Text style={s.text}>아침 {plan.perMeal.breakfast}</Text>
            <Text style={s.text}>점심 {plan.perMeal.lunch}</Text>
            <Text style={s.text}>저녁 {plan.perMeal.dinner}</Text>
          </View>
          <Text style={[s.sub, { marginTop: 6 }]}>
            탄 {plan.macros.carbs}g · 단 {plan.macros.protein}g · 지 {plan.macros.fat}g
          </Text>

          {plan.warnings.map((w) => (
            <Text key={w} style={{ color: C.warn, marginTop: 8, fontSize: 13 }}>
              ⚠️ {w}
            </Text>
          ))}
        </Card>
      )}

      <Button label="저장" disabled={!valid} onPress={() => onSave(draft)} />
      <Text style={[s.sub, { marginTop: 12, textAlign: "center" }]}>
        Mifflin-St Jeor 공식 기반 추정치예요. 질환이 있으면 전문가와 상담하세요.
      </Text>
    </ScrollView>
  );
}
