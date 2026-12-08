import { useNavigation } from "@react-navigation/native";
import { Text } from "react-native";
import { colors, ui } from "../theme";

export function HabitsEmpty() {
  const { navigate } = useNavigation();

  return (
    <Text style={ui.muted}>
      Nenhum hábito planejado para este dia.{" "}
      <Text
        accessibilityRole="link"
        style={{ color: colors.violetLight, textDecorationLine: "underline" }}
        onPress={() => navigate("new")}
      >
        Criar um hábito
      </Text>
    </Text>
  );
}
