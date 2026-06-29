import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

const recentTransactions = [
  { merchant: 'Groceries', category: 'Food', amount: '-$42.80' },
  { merchant: 'Salary', category: 'Income', amount: '+$2,480.00' },
  { merchant: 'Internet', category: 'Bills', amount: '-$64.00' },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.four, paddingBottom: BottomTabInset + insets.bottom + Spacing.six },
      ]}>
      <View style={styles.header}>
        <View>
          <ThemedText type="small" themeColor="textSecondary">
            Total balance
          </ThemedText>
          <ThemedText type="title">$4,825.40</ThemedText>
        </View>
        <ThemedView type="backgroundElement" style={styles.monthPill}>
          <ThemedText type="smallBold">June</ThemedText>
        </ThemedView>
      </View>

      <View style={styles.summaryRow}>
        <ThemedView type="backgroundElement" style={styles.summaryCard}>
          <ThemedText type="small" themeColor="textSecondary">
            Income
          </ThemedText>
          <ThemedText type="subtitle">$3,200</ThemedText>
        </ThemedView>
        <ThemedView type="backgroundElement" style={styles.summaryCard}>
          <ThemedText type="small" themeColor="textSecondary">
            Expenses
          </ThemedText>
          <ThemedText type="subtitle">$1,184</ThemedText>
        </ThemedView>
      </View>

      <ThemedView type="backgroundElement" style={styles.card}>
        <ThemedText type="smallBold">Recent activity</ThemedText>
        {recentTransactions.map((item) => (
          <View key={item.merchant} style={styles.transactionRow}>
            <View>
              <ThemedText type="default">{item.merchant}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {item.category}
              </ThemedText>
            </View>
            <ThemedText type="smallBold">{item.amount}</ThemedText>
          </View>
        ))}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  monthPill: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 999,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 24,
    padding: Spacing.four,
    gap: Spacing.one,
  },
  card: {
    borderRadius: 28,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
});
