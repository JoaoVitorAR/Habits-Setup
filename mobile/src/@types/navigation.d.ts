export type AppStackParamList = {
    home: undefined;
    new: undefined;
    habit: { date: string };
};

declare global {
    namespace ReactNavigation {
        interface RootParamList extends AppStackParamList {}
    }
}
