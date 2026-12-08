import { TouchableOpacity } from "react-native";
import { Feather } from '@expo/vector-icons'
import { colors } from "../theme";
import { useNavigation } from "@react-navigation/native";

export function BackButton() {
    const { goBack } = useNavigation();
    return (
        <TouchableOpacity 
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            hitSlop={8}
            activeOpacity={0.7}
            onPress={goBack}
        >
            <Feather 
                name="arrow-left"
                size={32}
                color={colors.muted}
            />
        </TouchableOpacity>
    )
}
