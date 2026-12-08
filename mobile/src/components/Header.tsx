import { StyleSheet, View, TouchableOpacity, Text } from "react-native";
import { Feather } from '@expo/vector-icons'
import { useNavigation } from "@react-navigation/native";
import { colors, ui } from "../theme";

import Logo from '../assets/logo.svg';

export function Header() {
    const { navigate } = useNavigation();
    return (
        <View style={[ui.row, styles.header]}>
            <Logo width={128} height={60} />

            <TouchableOpacity 
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Novo hábito"
                style={[ui.row, styles.button]}
                onPress={() => navigate('new')}
            >
                <Feather 
                    name="plus"
                    color={colors.text}
                    size={20}
                />

                <Text style={ui.label}>
                    Novo
                </Text>
            </TouchableOpacity>
 
 
        </View>
    )
}

const styles = StyleSheet.create({
    header: { justifyContent: "space-between" },
    button: {
        gap: 8,
        minHeight: 44,
        paddingHorizontal: 14,
        backgroundColor: colors.violet,
        borderRadius: 8,
    },
});
