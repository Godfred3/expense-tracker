import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { formatCurrency, useTransactions } from "@/lib/transactions";
import { useRouter } from "expo-router";
import { Check, WalletCards } from "lucide-react-native";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useToast } from "@/components/toast";

export default function BudgetScreen() {
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { budget, updateBudget, transactions } = useTransactions();
  const { showToast } = useToast();
  const [value, setValue] = useState(String(budget));
  const spent = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);
  const save = async () => {
    const next = Number(value);
    if (Number.isFinite(next) && next >= 0) {
      await updateBudget(next);
      showToast("Monthly budget saved.");
      router.back();
    }
  };
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: 24,
          paddingBottom: insets.bottom + 24,
        },
      ]}
    >
      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={styles.icon}>
          <WalletCards size={22} color="#fff" />
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Monthly spending limit
        </ThemedText>
        <View style={styles.inputRow}>
          <ThemedText type="title">$</ThemedText>
          <TextInput
            value={value}
            onChangeText={setValue}
            keyboardType="decimal-pad"
            style={[styles.input, { color: theme.text }]}
          />
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          You have {formatCurrency(Math.max(0, Number(value || 0) - spent))}{" "}
          remaining.
        </ThemedText>
      </ThemedView>
      <Pressable onPress={save} style={styles.button}>
        <Check color="#fff" size={20} />
        <ThemedText type="smallBold" style={styles.buttonText}>
          Save budget
        </ThemedText>
      </Pressable>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  content: { paddingHorizontal: 24, gap: 16 },
  card: { borderRadius: 28, padding: 24, gap: 12 },
  icon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
  },
  inputRow: { flexDirection: "row", alignItems: "center" },
  input: { flex: 1, fontSize: 48, fontWeight: "800", paddingHorizontal: 8 },
  button: {
    minHeight: 56,
    borderRadius: 20,
    backgroundColor: "#111827",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonText: { color: "#fff" },
});
