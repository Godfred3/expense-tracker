import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { formatCurrency, useTransactions } from "@/lib/transactions";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Trash2, WalletCards } from "lucide-react-native";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useToast } from "@/components/toast";

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { transactions, deleteTransaction } = useTransactions();
  const { showToast } = useToast();
  const transaction = transactions.find((item) => item.id === id);
  if (!transaction)
    return (
      <ThemedView style={styles.empty}>
        <ThemedText type="subtitle">Transaction not found</ThemedText>
      </ThemedView>
    );
  const remove = () =>
    Alert.alert("Delete transaction?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteTransaction(transaction.id);
          showToast("Transaction deleted.");
          router.back();
        },
      },
    ]);
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: 24,
        paddingTop: 24,
        paddingBottom: insets.bottom + 24,
        gap: 16,
      }}
    >
      <ThemedView type="backgroundElement" style={styles.hero}>
        <View style={styles.icon}>
          <WalletCards color="#fff" size={22} />
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          {transaction.type === "income" ? "Income" : "Expense"}
        </ThemedText>
        <ThemedText
          type="title"
          style={transaction.type === "income" ? styles.positive : undefined}
        >
          {transaction.type === "income" ? "+" : "-"}
          {formatCurrency(transaction.amount)}
        </ThemedText>
        <ThemedText type="subtitle">{transaction.merchant}</ThemedText>
      </ThemedView>
      <ThemedView type="backgroundElement" style={styles.details}>
        <Detail label="Category" value={transaction.category} />
        <Detail
          label="Date"
          value={new Date(transaction.date).toLocaleString([], {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        />
        <Detail
          label="Payment method"
          value={transaction.paymentMethod ?? "Not specified"}
        />
      </ThemedView>
      <Pressable onPress={() => router.push(`/transaction/edit/${transaction.id}`)} style={styles.edit}>
        <ThemedText type="smallBold" style={{ color: "#fff" }}>Edit transaction</ThemedText>
      </Pressable>
      <Pressable onPress={remove} style={styles.delete}>
        <Trash2 color="#DC2626" size={19} />
        <ThemedText type="smallBold" style={{ color: "#DC2626" }}>
          Delete transaction
        </ThemedText>
      </Pressable>
    </ScrollView>
  );
}
function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
    </View>
  );
}
const styles = StyleSheet.create({
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
  hero: { borderRadius: 30, padding: 24, gap: 8 },
  icon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  positive: { color: "#16A34A" },
  details: { borderRadius: 24, padding: 20, gap: 18 },
  detail: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  edit: { minHeight: 54, borderRadius: 18, backgroundColor: "#111827", alignItems: "center", justifyContent: "center" },
  delete: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: "#FEE2E2",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
});
