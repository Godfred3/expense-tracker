import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowDownLeft, ArrowUpRight, Bell, ChevronRight, Plus, WalletCards } from 'lucide-react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const summary = [
  { label: 'Income', value: '$4,200', helper: '+12% this month', tone: '#16A34A', icon: ArrowDownLeft },
  { label: 'Expenses', value: '$1,847', helper: '63% of budget', tone: '#EF4444', icon: ArrowUpRight },
];

const categories = [
  { name: 'Food', amount: '$420', percent: 72, color: '#F59E0B' },
  { name: 'Transport', amount: '$180', percent: 42, color: '#3B82F6' },
  { name: 'Bills', amount: '$640', percent: 86, color: '#8B5CF6' },
];

const recentTransactions = [
  { merchant: 'Freshmart Groceries', category: 'Food', amount: '-$42.80', time: 'Today, 9:24 AM' },
  { merchant: 'Design contract', category: 'Income', amount: '+$1,200.00', time: 'Yesterday, 4:16 PM' },
  { merchant: 'Fiber Internet', category: 'Bills', amount: '-$64.00', time: 'Jun 26, 8:00 AM' },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const theme = useTheme();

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
            Welcome back
          </ThemedText>
          <ThemedText type="subtitle">Track your money</ThemedText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="View notifications"
          style={({ pressed }) => [
            styles.iconButton,
            { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.75 : 1 },
          ]}>
          <Bell size={20} color={theme.text} strokeWidth={2.2} />
        </Pressable>
      </View>

      <ThemedView type="backgroundElement" style={styles.balanceCard}>
        <View style={styles.balanceTopRow}>
          <View style={styles.walletIcon}>
            <WalletCards size={22} color="#FFFFFF" strokeWidth={2.4} />
          </View>
          <ThemedView type="backgroundSelected" style={styles.monthPill}>
            <ThemedText type="smallBold">June</ThemedText>
          </ThemedView>
        </View>

        <View style={styles.balanceCopy}>
          <ThemedText type="small" themeColor="textSecondary">
            Total balance
          </ThemedText>
          <ThemedText type="title">$6,553.40</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            You have $2,353.40 left after planned bills.
          </ThemedText>
        </View>

        <View style={styles.budgetBlock}>
          <View style={styles.budgetHeader}>
            <ThemedText type="smallBold">Monthly budget</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              $1,847 / $3,000
            </ThemedText>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: theme.backgroundSelected }]}>
            <View style={styles.progressFill} />
          </View>
        </View>
      </ThemedView>

      <View style={styles.summaryRow}>
        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <ThemedView key={item.label} type="backgroundElement" style={styles.summaryCard}>
              <View style={[styles.summaryIcon, { backgroundColor: item.tone }]}>
                <Icon size={18} color="#FFFFFF" strokeWidth={2.5} />
              </View>
              <ThemedText type="small" themeColor="textSecondary">
                {item.label}
              </ThemedText>
              <ThemedText type="subtitle" style={styles.summaryValue}>
                {item.value}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {item.helper}
              </ThemedText>
            </ThemedView>
          );
        })}
      </View>

      <View style={styles.quickActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add a new expense"
          onPress={() => router.push('/add')}
          style={({ pressed }) => [styles.primaryAction, { opacity: pressed ? 0.82 : 1 }]}>
          <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
          <ThemedText type="smallBold" style={styles.primaryActionText}>
            Add expense
          </ThemedText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Review spending insights"
          onPress={() => router.push('/history')}
          style={({ pressed }) => [
            styles.secondaryAction,
            { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.75 : 1 },
          ]}>
          <ThemedText type="smallBold">Insights</ThemedText>
          <ChevronRight size={18} color={theme.text} strokeWidth={2.5} />
        </Pressable>
      </View>

      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={styles.sectionHeader}>
          <ThemedText type="smallBold">Spending by category</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            This month
          </ThemedText>
        </View>
        {categories.map((category) => (
          <View key={category.name} style={styles.categoryRow}>
            <View style={styles.categoryMeta}>
              <View style={[styles.categoryDot, { backgroundColor: category.color }]} />
              <View style={styles.categoryText}>
                <ThemedText type="default">{category.name}</ThemedText>
                <View style={[styles.categoryTrack, { backgroundColor: theme.backgroundSelected }]}>
                  <View
                    style={[
                      styles.categoryFill,
                      { width: `${category.percent}%`, backgroundColor: category.color },
                    ]}
                  />
                </View>
              </View>
            </View>
            <ThemedText type="smallBold">{category.amount}</ThemedText>
          </View>
        ))}
      </ThemedView>

      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={styles.sectionHeader}>
          <ThemedText type="smallBold">Recent activity</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            View all
          </ThemedText>
        </View>
        {recentTransactions.map((item) => (
          <View key={item.merchant} style={styles.transactionRow}>
            <View style={styles.transactionCopy}>
              <ThemedText type="default">{item.merchant}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {item.category} - {item.time}
              </ThemedText>
            </View>
            <ThemedText type="smallBold" style={item.amount.startsWith('+') ? styles.positiveAmount : undefined}>
              {item.amount}
            </ThemedText>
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
  balanceCard: {
    borderRadius: 32,
    padding: Spacing.four,
    gap: Spacing.four,
  },
  balanceTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.three,
  },
  walletIcon: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
  },
  monthPill: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 999,
  },
  balanceCopy: {
    gap: Spacing.one,
  },
  budgetBlock: {
    gap: Spacing.two,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    width: '62%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#111827',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 24,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  summaryIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  summaryValue: {
    fontSize: 26,
    lineHeight: 34,
  },
  quickActions: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  primaryAction: {
    flex: 1,
    minHeight: 54,
    borderRadius: 20,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    backgroundColor: '#111827',
  },
  primaryActionText: {
    color: '#FFFFFF',
  },
  secondaryAction: {
    flex: 1,
    minHeight: 54,
    borderRadius: 20,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  card: {
    borderRadius: 28,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  categoryMeta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  categoryText: {
    flex: 1,
    gap: Spacing.two,
  },
  categoryTrack: {
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
  },
  categoryFill: {
    height: '100%',
    borderRadius: 999,
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  transactionCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  positiveAmount: {
    color: '#16A34A',
  },
});
