import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

const transactions = [
  { date: 'Today', merchant: 'Coffee House', category: 'Food', amount: '-$6.40' },
  { date: 'Today', merchant: 'Fuel Station', category: 'Transport', amount: '-$38.20' },
  { date: 'Yesterday', merchant: 'Client payment', category: 'Income', amount: '+$850.00' },
  { date: 'Jun 26', merchant: 'Mobile plan', category: 'Bills', amount: '-$24.00' },
];

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.four, paddingBottom: BottomTabInset + insets.bottom + Spacing.six },
      ]}>
      <View>
        <ThemedText type="small" themeColor="textSecondary">
          Spending log
        </ThemedText>
        <ThemedText type="subtitle">History</ThemedText>
      </View>

      <ThemedView type="backgroundElement" style={styles.listCard}>
        {transactions.map((transaction) => (
          <View key={`${transaction.date}-${transaction.merchant}`} style={styles.row}>
            <View style={styles.rowMain}>
              <ThemedText type="small" themeColor="textSecondary">
                {transaction.date}
              </ThemedText>
              <ThemedText type="default">{transaction.merchant}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {transaction.category}
              </ThemedText>
            </View>
            <ThemedText type="smallBold">{transaction.amount}</ThemedText>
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
  listCard: {
    borderRadius: 28,
    padding: Spacing.four,
    gap: Spacing.four,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  rowMain: {
    flex: 1,
  },
});
