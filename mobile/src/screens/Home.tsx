import { useCallback, useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import dayjs from "dayjs";

import { generateRangeDatesFromYearStart } from "../utils/generate-range-between-dates";
import { HabitDay } from "../components/HabitDay";
import { Header } from "../components/Header";
import { Loading } from "../components/Loading";
import { api } from "../lib/axios";
import { colors, ui } from "../theme";

const weekDays = ["D", "S", "T", "Q", "Q", "S", "S"];
const datesFromYearStart = generateRangeDatesFromYearStart();
const firstWeekday = datesFromYearStart[0].getDay();
const calendarItems = [
  ...Array.from({ length: firstWeekday }, (_, index) => ({
    type: "placeholder" as const,
    key: `placeholder-${index}`,
  })),
  ...datesFromYearStart.map((date) => ({ type: "date" as const, date })),
];

type Summary = Array<{
  id: string;
  date: string;
  amount: number;
  completed: number;
}>;

export function Home() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<Summary>([]);
  const [error, setError] = useState(false);
  const { navigate } = useNavigation();
  const { width, height } = useWindowDimensions();
  const calendarWidth = Math.min(width - 32, 480);
  const daySize = Math.floor(calendarWidth / 7) - 8;
  const rowHeight = daySize + 8;
  const visibleRows = Math.max(1, Math.floor((height - 220) / rowHeight));
  const initialScrollIndex = Math.max(0, Math.ceil(calendarItems.length / 7) - visibleRows);

  const summaryByDate = useMemo(
    () =>
      new Map(
        summary.map((day) => [day.date.slice(0, 10), day]),
      ),
    [summary],
  );

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();

      api.get<Summary>("/summary", { signal: controller.signal })
        .then(({ data }) => {
          setSummary(data);
          setError(false);
        })
        .catch(() => {
          if (!controller.signal.aborted) setError(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });

      return () => controller.abort();
    }, []),
  );

  if (loading) return <Loading />;

  return (
    <View style={[styles.screen, { width: calendarWidth }]}>
      <Header />

      <Text accessibilityRole="header" style={[ui.title, styles.title]}>
        Seu ano em hábitos
      </Text>
      {error && <Text accessibilityRole="alert" style={ui.muted}>Não foi possível carregar o resumo de hábitos.</Text>}

      <View style={[ui.row, styles.week]}>
        {weekDays.map((weekDay, index) => (
          <Text
            key={`${weekDay}-${index}`}
            style={[styles.weekDay, { width: daySize }]}
          >
            {weekDay}
          </Text>
        ))}
      </View>

      <FlatList
        data={calendarItems}
        numColumns={7}
        keyExtractor={(item) =>
          item.type === "date" ? item.date.toISOString() : item.key
        }
        renderItem={({ item }) => {
          if (item.type === "placeholder") {
            return (
              <View
                style={{ width: daySize, height: daySize, margin: 4 }}
              />
            );
          }

          const dayWithHabits = summaryByDate.get(
            dayjs(item.date).format("YYYY-MM-DD"),
          );

          return (
            <HabitDay
              date={item.date}
              size={daySize}
              amountOfHabits={dayWithHabits?.amount}
              amountCompleted={dayWithHabits?.completed}
              onPress={() =>
                navigate("habit", { date: dayjs(item.date).format("YYYY-MM-DD") })
              }
            />
          );
        }}
        showsVerticalScrollIndicator={false}
        initialScrollIndex={initialScrollIndex}
        getItemLayout={(_, index) => ({ length: rowHeight, offset: rowHeight * index, index })}
        initialNumToRender={visibleRows + 2}
        windowSize={7}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignSelf: "center", paddingTop: 12 },
  title: { marginTop: 22, marginBottom: 6, fontSize: 25 },
  week: { marginTop: 12, marginBottom: 8 },
  weekDay: {
    color: colors.muted,
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    marginHorizontal: 4,
    textAlign: "center",
  },
});
