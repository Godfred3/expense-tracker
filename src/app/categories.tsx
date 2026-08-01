import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useTheme } from "@/hooks/use-theme";
import { useTransactions } from "@/lib/transactions";
import { Plus, Trash2 } from "lucide-react-native";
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

export default function CategoriesScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { categories, addCategory, removeCategory } = useTransactions();
  const { showToast } = useToast();
  const [value, setValue] = useState("");
  const add = async () => {
    const name = value.trim();
    if (!name) return;
    if (categories.includes(name)) {
      showToast("That category already exists.", "error");
      return;
    }
    if (name) {
      await addCategory(name);
      showToast("Category added.");
      setValue("");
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
      <ThemedText type="small" themeColor="textSecondary">
        Use categories to understand where your money goes.
      </ThemedText>
      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={styles.addRow}>
          <TextInput
            value={value}
            onChangeText={setValue}
            placeholder="New category"
            placeholderTextColor={theme.textSecondary}
            style={[
              styles.input,
              { color: theme.text, borderColor: theme.backgroundSelected },
            ]}
          />
          <Pressable onPress={add} style={styles.addButton}>
            <Plus color="#fff" size={20} />
          </Pressable>
        </View>
        {categories.length ? categories.map((category) => (
          <View key={category} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: "#64748B" }]} />
            <ThemedText type="default" style={{ flex: 1 }}>
              {category}
            </ThemedText>
            {category !== "Other" ? (
              <Pressable
                onPress={async () => { await removeCategory(category); showToast("Category removed."); }}
                accessibilityLabel={`Delete ${category}`}
              >
                <Trash2 size={18} color={theme.textSecondary} />
              </Pressable>
            ) : null}
          </View>
        )) : <ThemedText type="small" themeColor="textSecondary">No categories yet. Add one above to organize expenses.</ThemedText>}
      </ThemedView>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  card: { borderRadius: 28, padding: 20, gap: 18 },
  addRow: { flexDirection: "row", gap: 8 },
  input: {
    flex: 1,
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  addButton: {
    width: 50,
    borderRadius: 16,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
  },
  row: { minHeight: 46, flexDirection: "row", alignItems: "center", gap: 12 },
  dot: { width: 12, height: 12, borderRadius: 6 },
});
