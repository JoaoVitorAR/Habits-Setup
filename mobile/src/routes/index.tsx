import { DarkTheme, NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme";

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.background },
};

import { AppRoutes } from "./app.routes";

export function Routes(){
    return(
        <SafeAreaProvider>
          <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
            <NavigationContainer theme={theme}>
                <AppRoutes />
            </NavigationContainer>
          </SafeAreaView>
        </SafeAreaProvider>
    )
}
