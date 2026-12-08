import { StyleSheet, TouchableOpacity, TouchableOpacityProps } from "react-native";

import { generateProgressPercentage } from "../utils/generate-progress-percentage";
import dayjs from "dayjs";
import { colors } from "../theme";

const fills = [colors.surface, "#4c1d95", "#5b21b6", "#6d28d9", "#7c3aed", "#8b5cf6"];

interface Props extends TouchableOpacityProps {
    amountOfHabits?: number;
    amountCompleted?: number;
    date: Date;
    size: number;
};

export function HabitDay({ amountOfHabits = 0, amountCompleted = 0, date, size, ...rest}: Props) {

    const amountAccomplishedPercentage = amountOfHabits > 0 ? generateProgressPercentage(amountOfHabits, amountCompleted) : 0;
    const level = amountAccomplishedPercentage === 0
        ? 0
        : Math.min(5, 1 + Math.floor(amountAccomplishedPercentage / 20));
    const isCurrentDay = dayjs(date).isSame(dayjs(), 'day')

    return (
        <TouchableOpacity 
            accessibilityRole="button"
            accessibilityLabel={`${dayjs(date).format('dddd, DD/MM')}, ${amountAccomplishedPercentage}% concluído`}
            style={[styles.cell, {
                width: size,
                height: size,
                backgroundColor: fills[level],
                borderColor: isCurrentDay ? colors.violetLight : level > 0 ? fills[level] : colors.border,
            }]}
            activeOpacity={0.7}
            {...rest}
        />
    )
}

const styles = StyleSheet.create({
    cell: { borderRadius: 8, borderWidth: 1, margin: 4 },
});
