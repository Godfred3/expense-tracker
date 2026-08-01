import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { formatCurrency, useTransactions } from "@/lib/transactions";
import { useRouter } from "expo-router";
import { Search as SearchIcon } from "lucide-react-native";
import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SearchScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { transactions } = useTransactions();
  const [query, setQuery] = useState("");
  const results = useMemo(
    () =>
      transactions.filter((item) =>
        `${item.merchant} ${item.category}`
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
      ),
    [query, transactions],
  );
  const hasTransactions = transactions.length > 0;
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
      <View
        style={[styles.searchBox, { backgroundColor: theme.backgroundElement }]}
      >
        <SearchIcon size={20} color={theme.textSecondary} />
        <TextInput
          autoFocus
          value={query}
          onChangeText={setQuery}
          placeholder="Search merchant or category"
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text }]}
        />
      </View>
      {results.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => router.push(`/transaction/${item.id}`)}
        >
          <ThemedView type="backgroundElement" style={styles.row}>
            <View style={styles.copy}>
              <ThemedText type="smallBold">{item.merchant}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {item.category}
              </ThemedText>
            </View>
            <ThemedText
              type="smallBold"
              style={item.type === "income" ? styles.positive : undefined}
            >
              {item.type === "income" ? "+" : "-"}
              {formatCurrency(item.amount)}
            </ThemedText>
          </ThemedView>
        </Pressable>
      ))}
      {!results.length ? (
        <ThemedText type="default" themeColor="textSecondary">
          {hasTransactions ? "No matching transactions." : "No transactions yet. Add one from the dashboard to search it here."}
        </ThemedText>
      ) : null}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  searchBox: {
    minHeight: 54,
    borderRadius: 18,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: { flex: 1, fontSize: 16 },
  row: {
    borderRadius: 22,
    padding: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  copy: { flex: 1, gap: 4 },
  positive: { color: "#16A34A" },
});
