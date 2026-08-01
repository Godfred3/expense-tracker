import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowDownLeft, ArrowUpRight, CalendarRange, Filter, Search } from 'lucide-react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatCurrency, useTransactions } from '@/lib/transactions';
import { useRouter } from 'expo-router';

const filters = ['All', 'Expense', 'Income'];

type HistoryItem = { id: string; merchant: string; category: string; time: string; amount: string; tone: string };

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const router = useRouter();
  const { transactions: storedTransactions } = useTransactions();
  const [selectedFilter, setSelectedFilter] = useState('All');
  const currentMonth = new Date();
  const currentMonthTransactions = storedTransactions.filter((item) => {
    const date = new Date(item.date);
    return date.getFullYear() === currentMonth.getFullYear() && date.getMonth() === currentMonth.getMonth();
  });
  const totalIncome = currentMonthTransactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = currentMonthTransactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0);
  const monthLabel = currentMonth.toLocaleDateString([], { month: 'long' });

  const visibleTransactions = useMemo(() => {
    const filtered = storedTransactions.filter((item) => selectedFilter === 'All' || (selectedFilter === 'Income' ? item.type === 'income' : item.type === 'expense'));
    const grouped = filtered.reduce<Record<string, { group: string; total: number; items: HistoryItem[] }>>((groups, item) => {
      const date = new Date(item.date);
      const groupName = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      const group = groups[groupName] ?? { group: groupName, total: 0, items: [] };
      group.total += item.type === 'income' ? item.amount : -item.amount;
      group.items.push({ id: item.id, merchant: item.merchant, category: item.category, time: date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), amount: `${item.type === 'income' ? '+' : '-'}${formatCurrency(item.amount)}`, tone: item.type === 'income' ? '#16A34A' : '#64748B' });
      groups[groupName] = group;
      return groups;
    }, {});
    return Object.values(grouped).map((group) => ({ ...group, total: `${group.total >= 0 ? '+' : '-'}${formatCurrency(Math.abs(group.total))}` }));
  }, [selectedFilter, storedTransactions]);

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
          onPress={() => router.push('/search')}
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
              {monthLabel} movement
            </ThemedText>
            <ThemedText type="title">{formatCurrency(totalIncome - totalExpenses)}</ThemedText>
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
              <ThemedText type="smallBold">{formatCurrency(totalIncome)}</ThemedText>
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
              <ThemedText type="smallBold">{formatCurrency(totalExpenses)}</ThemedText>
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
          accessibilityLabel="Reset transaction filters"
          onPress={() => setSelectedFilter('All')}
          style={({ pressed }) => [
            styles.filterButton,
            { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.75 : 1 },
          ]}>
          <Filter size={18} color={theme.text} strokeWidth={2.3} />
        </Pressable>
      </View>

      {visibleTransactions.length ? visibleTransactions.map((group) => (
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
            <Pressable key={transaction.id} onPress={() => router.push(`/transaction/${transaction.id}`)} style={styles.row}>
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
                style={[styles.rowAmount, transaction.amount.startsWith('+') ? styles.positiveAmount : undefined]}
                >
                {transaction.amount}
              </ThemedText>
            </Pressable>
          ))}
        </ThemedView>
      )) : <ThemedView type="backgroundElement" style={styles.emptyState}><ThemedText type="subtitle">No transactions yet</ThemedText><ThemedText type="default" themeColor="textSecondary">Your saved expenses and income will appear here.</ThemedText><Pressable onPress={() => router.push('/add')} style={styles.emptyAction}><ThemedText type="smallBold" style={styles.activeFilterText}>Add transaction</ThemedText></Pressable></ThemedView>}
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
    flexWrap: 'wrap',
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
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  filterChips: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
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
    minWidth: 0,
    gap: Spacing.one,
  },
  rowAmount: {
    flexShrink: 0,
  },
  positiveAmount: {
    color: '#16A34A',
  },
  negativeAmount: {
    color: '#EF4444',
  },
  emptyState: {
    borderRadius: 28,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  emptyAction: {
    minHeight: 44,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
