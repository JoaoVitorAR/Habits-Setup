import {
  TouchableOpacity,
  TouchableOpacityProps,
  StyleSheet,
  View,
  Text,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { colors, ui } from "../theme";

interface Props extends TouchableOpacityProps {
  title: string;
  checked?: boolean;
}

export function CheckBox({ title, checked = false, disabled, ...rest }: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: Boolean(disabled) }}
      disabled={disabled}
      style={[ui.row, styles.row, disabled && styles.disabled]}
      {...rest}
    >
      <View style={[styles.box, checked && styles.checked]}>
        {checked && <Feather name="check" size={20} color={colors.text} />}
      </View>
      <Text style={[ui.label, styles.label]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 44, gap: 12 },
  label: { flexShrink: 1 },
  disabled: { opacity: 0.65 },
  box: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checked: { backgroundColor: colors.green },
});
