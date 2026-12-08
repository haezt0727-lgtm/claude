import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { ActivityIndicator, Alert, Image, ScrollView, Text, TextInput, View } from "react-native";
import { analyzePhoto } from "../api";
import { FoodItem, MEAL_LABEL, Meal, MealType, today } from "../storage";
import { Button, C, Card, Chips, Field, s } from "../ui";

function guessMealType(d = new Date()): MealType {
  const h = d.getHours();
  if (h >= 5 && h < 11) return "breakfast";
  if (h >= 11 && h < 16) return "lunch";
  if (h >= 16 && h < 22) return "dinner";
  return "snack";
}

const EMPTY_ITEM: FoodItem = { name: "", portion: "1인분", calories: 0, carbs_g: 0, protein_g: 0, fat_g: 0 };

export default function AddMealScreen({ onSave }: { onSave: (m: Meal) => void }) {
  const [type, setType] = useState<MealType>(guessMealType());
  const [photo, setPhoto] = useState<{ uri: string; base64: string } | null>(null);
  const [hint, setHint] = useState("");
  const [items, setItems] = useState<FoodItem[]>([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setPhoto(null);
    setHint("");
    setItems([]);
    setNote("");
    setType(guessMealType());
  };

  const pick = async (from: "camera" | "library") => {
    const perm =
      from === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("권한 필요", from === "camera" ? "카메라 권한을 허용해주세요." : "사진 접근 권한을 허용해주세요.");
      return;
    }
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 1 };
    const result =
      from === "camera" ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (result.canceled || !result.assets[0]) return;

    // 업로드 용량 줄이기: 긴 변 1024px로 리사이즈 + JPEG 압축
    const ctx = ImageManipulator.ImageManipulator.manipulate(result.assets[0].uri).resize({ width: 1024 });
    const img = await (await ctx.renderAsync()).saveAsync({
      compress: 0.7,
      format: ImageManipulator.SaveFormat.JPEG,
      base64: true,
    });
    if (!img.base64) return;
    setPhoto({ uri: img.uri, base64: img.base64 });
    setItems([]);
    setNote("");
  };

  const analyze = async () => {
    if (!photo) return;
    setLoading(true);
    try {
      const r = await analyzePhoto(photo.base64, hint);
      if (!r.is_food) {
        Alert.alert("음식이 안 보여요", r.note || "다른 사진으로 다시 시도해주세요.");
        return;
      }
      setItems(r.items);
      setNote(r.note);
    } catch (e) {
      Alert.alert("분석 실패", e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const update = (idx: number, patch: Partial<FoodItem>) =>
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));

  const total = items.reduce((sum, i) => sum + (i.calories || 0), 0);

  const save = () => {
    const clean = items.filter((i) => i.name.trim());
    if (clean.length === 0) {
      Alert.alert("음식을 하나 이상 입력해주세요.");
      return;
    }
    onSave({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: today(),
      type,
      items: clean,
      photoUri: photo?.uri,
      createdAt: Date.now(),
    });
    reset();
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <Card title="어떤 식사?">
        <Chips
          options={(Object.keys(MEAL_LABEL) as MealType[]).map((t) => ({ value: t, label: MEAL_LABEL[t] }))}
          value={type}
          onChange={setType}
        />
      </Card>

      <Card title="사진으로 칼로리 계산">
        {photo ? (
          <Image source={{ uri: photo.uri }} style={{ width: "100%", aspectRatio: 4 / 3, borderRadius: 10 }} />
        ) : null}
        <View style={{ flexDirection: "row", gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Button label="📷 촬영" onPress={() => pick("camera")} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="🖼 앨범" kind="ghost" onPress={() => pick("library")} />
          </View>
        </View>
        {photo && (
          <>
            <View style={{ marginTop: 10 }}>
              <Field label="메모 (선택) — 예: 밥 반공기, 소스 없이" value={hint} onChangeText={setHint} />
            </View>
            {loading ? (
              <ActivityIndicator style={{ marginTop: 12 }} color={C.primary} />
            ) : (
              <Button label="AI로 분석하기" onPress={analyze} />
            )}
          </>
        )}
      </Card>

      <Card title={`음식 목록 · ${Math.round(total)} kcal`}>
        {note ? <Text style={[s.sub, { marginBottom: 8 }]}>💡 {note}</Text> : null}
        {items.map((it, idx) => (
          <View key={idx} style={{ borderBottomWidth: 1, borderColor: C.line, paddingVertical: 8 }}>
            <View style={{ flexDirection: "row", gap: 6 }}>
              <TextInput
                style={[s.input, { flex: 2 }]}
                placeholder="음식"
                value={it.name}
                onChangeText={(v) => update(idx, { name: v })}
              />
              <TextInput
                style={[s.input, { flex: 1.2 }]}
                placeholder="분량"
                value={it.portion}
                onChangeText={(v) => update(idx, { portion: v })}
              />
              <TextInput
                style={[s.input, { flex: 1 }]}
                placeholder="kcal"
                keyboardType="number-pad"
                value={it.calories ? String(Math.round(it.calories)) : ""}
                onChangeText={(v) => update(idx, { calories: Number(v) || 0 })}
              />
            </View>
            <View style={[s.row, { marginTop: 4 }]}>
              <Text style={s.sub}>
                탄 {Math.round(it.carbs_g)}g · 단 {Math.round(it.protein_g)}g · 지 {Math.round(it.fat_g)}g
              </Text>
              <Text style={{ color: C.danger }} onPress={() => setItems((p) => p.filter((_, i) => i !== idx))}>
                삭제
              </Text>
            </View>
          </View>
        ))}
        <Button label="+ 직접 추가" kind="ghost" onPress={() => setItems((p) => [...p, { ...EMPTY_ITEM }])} />
      </Card>

      <Button label="기록 저장" onPress={save} disabled={items.length === 0} />
    </ScrollView>
  );
}
