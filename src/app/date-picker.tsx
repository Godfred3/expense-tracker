import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function DatePickerScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type?: string }>();
  const insets = useSafeAreaInsets();
  const today = new Date();
  const options = [0, 1, 2, 3, 4, 5, 6].map((daysAgo) => {
    const date = new Date(today);
    date.setDate(today.getDate() - daysAgo);
    return date;
  });
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: 24,
        paddingTop: 20,
        paddingBottom: insets.bottom + 20,
        gap: 10,
      }}
    >
      {options.map((date) => (
        <Pressable
          key={date.toISOString()}
          onPress={() =>
            router.replace({
              pathname: "/add",
              params: { date: date.toISOString(), ...(type ? { type } : {}) },
            })
          }
        >
          <ThemedView type="backgroundElement" style={styles.row}>
            <CalendarDays size={20} color={theme.text} />
            <ThemedText type="smallBold" style={{ flex: 1 }}>
              {date.toLocaleDateString([], {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {date.toLocaleDateString([], { year: "numeric" })}
            </ThemedText>
          </ThemedView>
        </Pressable>
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  row: {
    minHeight: 58,
    borderRadius: 18,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
});
