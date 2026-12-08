import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import dayjs from "dayjs";
import type { AppStackParamList } from "../@types/navigation";

import { BackButton } from "../components/BackButton";
import { CheckBox } from "../components/CheckBox";
import { HabitsEmpty } from "../components/HabitsEmpty";
import { Loading } from "../components/Loading";
import { ProgressBar } from "../components/ProgressBar";
import { api } from "../lib/axios";
import { generateProgressPercentage } from "../utils/generate-progress-percentage";
import { ui } from "../theme";

interface DayInfo {
  completedHabits: string[];
  possibleHabits: Array<{ id: string; title: string }>;
}

export function Habit() {
  const [loading, setLoading] = useState(true);
  const [dayInfo, setDayInfo] = useState<DayInfo>();
  const [completedHabits, setCompletedHabits] = useState<string[]>([]);
  const [pendingHabit, setPendingHabit] = useState<string>();
  const { params: { date } } = useRoute<RouteProp<AppStackParamList, "habit">>();

  const parsedDate = dayjs(date);
  const isToday = parsedDate.isSame(dayjs(), "day");
  const habitsProgress = dayInfo?.possibleHabits.length
    ? generateProgressPercentage(
        dayInfo.possibleHabits.length,
        completedHabits.length,
      )
    : 0;

  useEffect(() => {
    const controller = new AbortController();
    async function fetchHabits() {
      try {
        setLoading(true);
        const response = await api.get<DayInfo>("/day", { params: { date }, signal: controller.signal });
        setDayInfo(response.data);
        setCompletedHabits(response.data.completedHabits);
      } catch {
        if (controller.signal.aborted) return;
        Alert.alert(
          "Ops",
          "Não foi possível carregar as informações dos hábitos.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchHabits();
    return () => controller.abort();
  }, [date]);

  async function handleToggleHabit(habitId: string) {
    if (pendingHabit) return;
    try {
      setPendingHabit(habitId);
      const { data } = await api.patch<{ completed: boolean }>(`/habits/${habitId}/toggle`, { date });
      setCompletedHabits((currentHabits) => {
        const completedIds = new Set(currentHabits);
        if (data.completed) completedIds.add(habitId);
        else completedIds.delete(habitId);
        return [...completedIds];
      });
    } catch {
      Alert.alert("Ops", "Não foi possível atualizar o status do hábito.");
    } finally {
      setPendingHabit(undefined);
    }
  }

  if (loading) return <Loading />;

  return (
    <View style={ui.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <BackButton />

        <Text style={[ui.muted, styles.weekDay]}>
          {parsedDate.format("dddd")}
        </Text>
        <Text style={ui.title} accessibilityRole="header">
          {parsedDate.format("DD/MM")}
        </Text>

        <ProgressBar progress={habitsProgress} />

        <View style={styles.habits}>
          {dayInfo?.possibleHabits.length ? (
            dayInfo.possibleHabits.map((habit) => (
              <CheckBox
                key={habit.id}
                title={habit.title}
                checked={completedHabits.includes(habit.id)}
                onPress={() => handleToggleHabit(habit.id)}
                disabled={!isToday || Boolean(pendingHabit)}
              />
            ))
          ) : (
            <HabitsEmpty />
          )}
        </View>

        {!isToday && (
          <Text style={[ui.muted, styles.readOnly]}>
            Você pode marcar apenas os hábitos de hoje.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  weekDay: { marginTop: 24 },
  habits: { marginTop: 20 },
  readOnly: { marginTop: 28, textAlign: "center" },
});
