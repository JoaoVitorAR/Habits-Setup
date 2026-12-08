import { StyleSheet, View } from "react-native";
import { colors } from "../theme";

export function ProgressBar({ progress = 0 }: { progress?: number }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Progresso dos hábitos"
      accessibilityValue={{ min: 0, max: 100, now: progress }}
      style={styles.track}
    >
      <View style={[styles.fill, { width: `${progress}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 12, marginTop: 16, borderRadius: 6, backgroundColor: colors.border },
  fill: { height: "100%", borderRadius: 6, backgroundColor: colors.violet },
});
