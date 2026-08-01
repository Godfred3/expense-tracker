import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check } from "lucide-react-native";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { useTransactions } from "@/lib/transactions";
import { useToast } from "@/components/toast";

export default function EditTransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { transactions, updateTransaction, categories } = useTransactions();
  const { showToast } = useToast();
  const transaction = transactions.find((item) => item.id === id);
  const [merchant, setMerchant] = useState(transaction?.merchant ?? "");
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : "");
  const [category, setCategory] = useState(transaction?.category ?? categories[0]);

  if (!transaction) return <ThemedView style={styles.empty}><ThemedText type="subtitle">Transaction not found</ThemedText></ThemedView>;

  const save = async () => {
    const nextAmount = Number(amount);
    if (!merchant.trim() || !Number.isFinite(nextAmount) || nextAmount <= 0) return;
    await updateTransaction({ ...transaction, merchant: merchant.trim(), amount: nextAmount, category });
    showToast("Transaction updated.");
    router.back();
  };

  return <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: theme.background }} contentContainerStyle={{ padding: 24, paddingTop: 24, paddingBottom: insets.bottom + 24, gap: 16 }}>
    <ThemedView type="backgroundElement" style={styles.card}>
      <View style={styles.group}><ThemedText type="smallBold">Merchant or note</ThemedText><TextInput value={merchant} onChangeText={setMerchant} style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]} /></View>
      <View style={styles.group}><ThemedText type="smallBold">Amount</ThemedText><View style={styles.amountRow}><ThemedText type="subtitle">$</ThemedText><TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" style={[styles.amountInput, { color: theme.text }]} /></View></View>
      <View style={styles.group}><ThemedText type="smallBold">Category</ThemedText><View style={styles.chips}>{categories.map((item) => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip, { backgroundColor: category === item ? "#111827" : theme.backgroundSelected }]}><ThemedText type="smallBold" style={category === item ? styles.active : undefined}>{item}</ThemedText></Pressable>)}</View></View>
    </ThemedView>
    <Pressable onPress={save} style={styles.button}><Check color="#fff" size={20} /><ThemedText type="smallBold" style={styles.buttonText}>Save changes</ThemedText></Pressable>
  </ScrollView>;
}

const styles = StyleSheet.create({ empty: { flex: 1, alignItems: "center", justifyContent: "center" }, card: { borderRadius: 28, padding: 24, gap: 20 }, group: { gap: 8 }, input: { minHeight: 52, borderWidth: 1, borderRadius: 16, paddingHorizontal: 16, fontSize: 16 }, amountRow: { flexDirection: "row", alignItems: "center" }, amountInput: { flex: 1, fontSize: 38, fontWeight: "800", paddingHorizontal: 8 }, chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: 999, alignItems: "center", justifyContent: "center" }, active: { color: "#fff" }, button: { minHeight: 56, borderRadius: 20, backgroundColor: "#111827", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }, buttonText: { color: "#fff" } });
