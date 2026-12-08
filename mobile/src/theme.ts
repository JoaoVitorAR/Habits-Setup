import { StyleSheet } from "react-native";

export const colors = {
  background: "#09090a",
  surface: "#18181b",
  border: "#27272a",
  muted: "#a1a1aa",
  text: "#fafafa",
  violet: "#7c3aed",
  violetLight: "#c4b5fd",
  green: "#15803d",
};

export const ui = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  title: { color: colors.text, fontSize: 28, fontFamily: "Inter_800ExtraBold" },
  label: { color: colors.text, fontSize: 16, fontFamily: "Inter_600SemiBold" },
  muted: { color: colors.muted, fontSize: 15, fontFamily: "Inter_400Regular" },
  row: { flexDirection: "row", alignItems: "center" },
});
