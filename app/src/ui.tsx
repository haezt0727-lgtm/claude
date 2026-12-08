import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

export const C = {
  bg: "#F6F7F9",
  card: "#FFFFFF",
  text: "#1B1F24",
  sub: "#6B7280",
  line: "#E5E7EB",
  primary: "#16A34A",
  warn: "#B45309",
  danger: "#DC2626",
};

export function Card({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <View style={s.card}>
      {title ? <Text style={s.cardTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

export function Button({
  label,
  onPress,
  kind = "primary",
  disabled,
}: {
  label: string;
  onPress: () => void;
  kind?: "primary" | "ghost" | "danger";
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        kind === "primary" && { backgroundColor: C.primary },
        kind === "ghost" && { backgroundColor: "transparent", borderWidth: 1, borderColor: C.line },
        kind === "danger" && { backgroundColor: "transparent" },
        (pressed || disabled) && { opacity: 0.6 },
      ]}
    >
      <Text
        style={[
          s.btnText,
          kind !== "primary" && { color: kind === "danger" ? C.danger : C.text },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={C.sub} style={s.input} {...props} />
    </View>
  );
}

export function Chips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={s.chips}>
      {options.map((o) => (
        <Pressable
          key={o.value}
          onPress={() => onChange(o.value)}
          style={[s.chip, value === o.value && { backgroundColor: C.primary, borderColor: C.primary }]}
        >
          <Text style={{ color: value === o.value ? "#fff" : C.text }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
  const ratio = max > 0 ? value / max : 0;
  return (
    <View style={s.barBg}>
      <View
        style={[
          s.barFg,
          { width: `${Math.min(100, ratio * 100)}%`, backgroundColor: ratio > 1 ? C.danger : C.primary },
        ]}
      />
    </View>
  );
}

export const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 14, padding: 16, marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: C.text, marginBottom: 10 },
  btn: { borderRadius: 10, paddingVertical: 13, alignItems: "center", marginTop: 8 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  label: { color: C.sub, fontSize: 13, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: C.text,
    backgroundColor: "#fff",
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  barBg: { height: 10, backgroundColor: C.line, borderRadius: 5, overflow: "hidden", marginVertical: 8 },
  barFg: { height: 10, borderRadius: 5 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  big: { fontSize: 28, fontWeight: "800", color: C.text },
  sub: { color: C.sub, fontSize: 13 },
  text: { color: C.text, fontSize: 15 },
});
