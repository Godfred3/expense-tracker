import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { Bell, Target } from "lucide-react-native";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTransactions } from "@/lib/transactions";

export default function NotificationsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { budget, transactions } = useTransactions();
  const now = new Date();
  const expenses = transactions.filter((item) => {
    const date = new Date(item.date);
    return item.type === "expense" && date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  }).reduce((sum, item) => sum + item.amount, 0);
  const notifications = [
    ...(budget <= 0 ? ["Set a monthly budget to start tracking your progress."] : []),
    ...(budget > 0 && expenses >= budget ? ["Your expenses have reached your monthly budget."] : []),
  ];
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: 24,
        paddingTop: 24,
        paddingBottom: insets.bottom + 24,
        gap: 12,
      }}
    >
      {notifications.length ? notifications.map((message) => <ThemedView key={message} type="backgroundElement" style={styles.row}>
        <View style={styles.icon}>
          <Target color="#fff" size={20} />
        </View>
        <View style={styles.copy}>
          <ThemedText type="smallBold">Budget tracking is ready</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {message}
          </ThemedText>
        </View>
      </ThemedView>) : <ThemedView type="backgroundElement" style={styles.emptyState}>
        <Bell color={theme.textSecondary} size={24} />
        <ThemedText type="subtitle">No notifications</ThemedText>
        <ThemedText type="default" themeColor="textSecondary">You’re all caught up.</ThemedText>
      </ThemedView>}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  row: { borderRadius: 24, padding: 18, flexDirection: "row", gap: 14 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#8B5CF6",
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { flex: 1, gap: 4 },
  emptyState: { borderRadius: 24, padding: 24, alignItems: "center", gap: 8 },
});
