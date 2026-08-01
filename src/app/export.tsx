import { useState } from "react";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { useTransactions } from "@/lib/transactions";
import { Download } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useToast } from "@/components/toast";

export default function ExportScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { transactions } = useTransactions();
  const { showToast } = useToast();
  const [status, setStatus] = useState("");
  const exportCsv = async () => {
    const escape = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
    const csv = ["Date,Type,Merchant,Category,Payment method,Amount", ...transactions.map((item) => [new Date(item.date).toISOString(), item.type, item.merchant, item.category, item.paymentMethod ?? "", item.amount].map(escape).join(","))].join("\n");
    const uri = `${FileSystem.documentDirectory}trackes-transactions.csv`;
    await FileSystem.writeAsStringAsync(uri, csv, { encoding: FileSystem.EncodingType.UTF8 });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: "text/csv", dialogTitle: "Export TrackEs transactions" });
      setStatus("CSV ready to share.");
      showToast("CSV ready to share.");
    } else {
      setStatus("CSV saved locally on this device.");
      showToast("CSV saved locally on this device.");
    }
  };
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
      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="subtitle">Your data stays yours.</ThemedText>
        <ThemedText type="default" themeColor="textSecondary">
          Export a copy of your {transactions.length} locally stored
          transactions whenever you need it.
        </ThemedText>
      </ThemedView>
      <Pressable disabled={!transactions.length} onPress={exportCsv} style={[styles.button, !transactions.length && styles.disabledButton]}>
        <Download color="#fff" size={20} />
        <ThemedText type="smallBold" style={styles.buttonText}>
          Export CSV
        </ThemedText>
      </Pressable>
      {status ? <ThemedText type="small" themeColor="textSecondary">{status}</ThemedText> : null}
      {!transactions.length ? <ThemedText type="small" themeColor="textSecondary">Add transactions before exporting your data.</ThemedText> : null}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  card: { borderRadius: 28, padding: 24, gap: 12 },
  button: {
    minHeight: 56,
    borderRadius: 20,
    backgroundColor: "#111827",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  buttonText: { color: "#fff" },
  disabledButton: { opacity: 0.42 },
});
