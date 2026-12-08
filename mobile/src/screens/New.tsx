import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import { BackButton } from "../components/BackButton";
import { CheckBox } from "../components/CheckBox";
import { api } from "../lib/axios";
import { colors, ui } from "../theme";

const availableWeekDays = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

export function New() {
  const [weekDays, setWeekDays] = useState<number[]>([]);
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { goBack } = useNavigation();

  function handleToggleWeekDay(weekDayIndex: number) {
    setWeekDays((currentDays) =>
      currentDays.includes(weekDayIndex)
        ? currentDays.filter((weekDay) => weekDay !== weekDayIndex)
        : [...currentDays, weekDayIndex],
    );
  }

  async function handleCreateNewHabit() {
    if (submitting) return;
    const normalizedTitle = title.trim();
    if (!normalizedTitle || weekDays.length === 0) {
      Alert.alert(
        "Novo hábito",
        "Informe o nome do hábito e escolha a periodicidade.",
      );
      return;
    }

    try {
      setSubmitting(true);
      await api.post("/habits", { title: normalizedTitle, weekDays });
      goBack();
    } catch {
      Alert.alert("Ops", "Não foi possível criar o novo hábito.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={ui.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <BackButton />

        <Text style={[ui.title, styles.section]} accessibilityRole="header">
          Criar hábito
        </Text>
        <Text style={[ui.label, styles.section]}>
          Qual seu comprometimento?
        </Text>

        <TextInput
          accessibilityLabel="Nome do hábito"
          style={styles.input}
          placeholder="Ex.: exercícios, dormir bem..."
          placeholderTextColor={colors.muted}
          maxLength={120}
          onChangeText={setTitle}
          value={title}
        />

        <Text style={[ui.label, styles.section]}>
          Qual a recorrência?
        </Text>

        {availableWeekDays.map((weekDay, index) => (
          <CheckBox
            key={weekDay}
            title={weekDay}
            checked={weekDays.includes(index)}
            onPress={() => handleToggleWeekDay(index)}
          />
        ))}

        <TouchableOpacity
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityState={{ disabled: submitting, busy: submitting }}
          disabled={submitting}
          style={[ui.row, styles.submit, submitting && styles.disabled]}
          onPress={handleCreateNewHabit}
        >
          <Feather name="check" size={20} color={colors.text} />
          <Text style={ui.label}>
            {submitting ? "Criando..." : "Confirmar"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 20, marginBottom: 8 },
  input: {
    color: colors.text,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 48,
    paddingHorizontal: 14,
    fontFamily: "Inter_400Regular",
    fontSize: 16,
  },
  submit: {
    gap: 8,
    marginTop: 20,
    minHeight: 48,
    backgroundColor: colors.green,
    justifyContent: "center",
    borderRadius: 8,
  },
  disabled: { opacity: 0.65 },
});
