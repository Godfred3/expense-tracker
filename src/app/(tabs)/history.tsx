import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowDownLeft, ArrowUpRight, CalendarRange, Filter, Search } from 'lucide-react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const filters = ['All', 'Expense', 'Income'];

const transactions = [
  {
    group: 'Today',
    total: '-$87.40',
    items: [
      { merchant: 'Freshmart Groceries', category: 'Food', time: '9:24 AM', amount: '-$42.80', tone: '#F59E0B' },
      { merchant: 'Fuel Station', category: 'Transport', time: '7:50 AM', amount: '-$38.20', tone: '#3B82F6' },
      { merchant: 'Coffee House', category: 'Food', time: '7:18 AM', amount: '-$6.40', tone: '#F59E0B' },
    ],
  },
  {
    group: 'Yesterday',
    total: '+$1,136.00',
    items: [
      { merchant: 'Design contract', category: 'Income', time: '4:16 PM', amount: '+$1,200.00', tone: '#16A34A' },
      { merchant: 'Fiber Internet', category: 'Bills', time: '8:00 AM', amount: '-$64.00', tone: '#8B5CF6' },
    ],
  },
  {
    group: 'June 25',
    total: '-$118.90',
    items: [
      { merchant: 'Pharmacy Plus', category: 'Health', time: '6:42 PM', amount: '-$28.90', tone: '#10B981' },
      { merchant: 'City Mall', category: 'Shopping', time: '1:05 PM', amount: '-$90.00', tone: '#EC4899' },
    ],
  },
];

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const [selectedFilter, setSelectedFilter] = useState('All');

  const visibleTransactions = useMemo(() => {
    if (selectedFilter === 'All') {
      return transactions;
    }

    return transactions
      .map((group) => ({
        ...group,
        items: group.items.filter((item) =>
          selectedFilter === 'Income' ? item.amount.startsWith('+') : item.amount.startsWith('-'),
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [selectedFilter]);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.four, paddingBottom: BottomTabInset + insets.bottom + Spacing.six },
      ]}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <ThemedText type="small" themeColor="textSecondary">
            Spending log
          </ThemedText>
          <ThemedText type="subtitle">History</ThemedText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Search transactions"
          style={({ pressed }) => [
            styles.iconButton,
            { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.75 : 1 },
          ]}>
          <Search size={20} color={theme.text} strokeWidth={2.2} />
        </Pressable>
      </View>

      <ThemedView type="backgroundElement" style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <View>
            <ThemedText type="small" themeColor="textSecondary">
              June movement
            </ThemedText>
            <ThemedText type="title">$2,353.40</ThemedText>
          </View>
          <ThemedView type="backgroundSelected" style={styles.periodPill}>
            <CalendarRange size={16} color={theme.text} strokeWidth={2.2} />
            <ThemedText type="smallBold">This month</ThemedText>
          </ThemedView>
        </View>

        <View style={styles.metricRow}>
          <View style={styles.metricItem}>
            <View style={[styles.metricIcon, { backgroundColor: '#16A34A' }]}>
              <ArrowDownLeft size={17} color="#FFFFFF" strokeWidth={2.5} />
            </View>
            <View>
              <ThemedText type="small" themeColor="textSecondary">
                Money in
              </ThemedText>
              <ThemedText type="smallBold">$4,200</ThemedText>
            </View>
          </View>
          <View style={styles.metricItem}>
            <View style={[styles.metricIcon, { backgroundColor: '#EF4444' }]}>
              <ArrowUpRight size={17} color="#FFFFFF" strokeWidth={2.5} />
            </View>
            <View>
              <ThemedText type="small" themeColor="textSecondary">
                Money out
              </ThemedText>
              <ThemedText type="smallBold">$1,847</ThemedText>
            </View>
          </View>
        </View>
      </ThemedView>

      <View style={styles.filterBar}>
        <View style={styles.filterChips}>
          {filters.map((filter) => (
            <Pressable
              key={filter}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedFilter === filter }}
              onPress={() => setSelectedFilter(filter)}
              style={({ pressed }) => [
                styles.filterChip,
                {
                  backgroundColor: selectedFilter === filter ? '#111827' : theme.backgroundElement,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}>
              <ThemedText type="smallBold" style={selectedFilter === filter ? styles.activeFilterText : undefined}>
                {filter}
              </ThemedText>
            </Pressable>
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open transaction filters"
          style={({ pressed }) => [
            styles.filterButton,
            { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.75 : 1 },
          ]}>
          <Filter size={18} color={theme.text} strokeWidth={2.3} />
        </Pressable>
      </View>

      {visibleTransactions.map((group) => (
        <ThemedView key={group.group} type="backgroundElement" style={styles.listCard}>
          <View style={styles.groupHeader}>
            <ThemedText type="smallBold">{group.group}</ThemedText>
            <ThemedText
              type="smallBold"
              style={group.total.startsWith('+') ? styles.positiveAmount : styles.negativeAmount}>
              {group.total}
            </ThemedText>
          </View>
          {group.items.map((transaction) => (
            <View key={`${group.group}-${transaction.merchant}`} style={styles.row}>
              <View style={[styles.transactionIcon, { backgroundColor: transaction.tone }]}>
                <ThemedText type="smallBold" style={styles.transactionIconText}>
                  {transaction.category.charAt(0)}
                </ThemedText>
              </View>
              <View style={styles.rowMain}>
                <ThemedText type="default">{transaction.merchant}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {transaction.category} - {transaction.time}
                </ThemedText>
              </View>
              <ThemedText
                type="smallBold"
                style={transaction.amount.startsWith('+') ? styles.positiveAmount : undefined}>
                {transaction.amount}
              </ThemedText>
            </View>
          ))}
        </ThemedView>
      ))}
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
    alignItems: 'center',
    gap: Spacing.three,
  },
  headerCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    borderRadius: 32,
    padding: Spacing.four,
    gap: Spacing.four,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.three,
  },
  periodPill: {
    minHeight: 40,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  metricRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  metricItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  metricIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  filterChips: {
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.two,
  },
  filterChip: {
    minHeight: 42,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeFilterText: {
    color: '#FFFFFF',
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listCard: {
    borderRadius: 28,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  transactionIcon: {
    width: 42,
    height: 42,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transactionIconText: {
    color: '#FFFFFF',
  },
  rowMain: {
    flex: 1,
    gap: Spacing.one,
  },
  positiveAmount: {
    color: '#16A34A',
  },
  negativeAmount: {
    color: '#EF4444',
  },
});
