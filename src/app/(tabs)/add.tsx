import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CalendarDays, Check, ChevronDown, CircleDollarSign, Plus, ReceiptText, WalletCards } from 'lucide-react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const categories = [
  { label: 'Food', color: '#F59E0B' },
  { label: 'Transport', color: '#3B82F6' },
  { label: 'Bills', color: '#8B5CF6' },
  { label: 'Shopping', color: '#EC4899' },
  { label: 'Health', color: '#10B981' },
  { label: 'Other', color: '#64748B' },
];

const paymentMethods = ['Cash', 'Card', 'Mobile money'];

export default function AddScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const theme = useTheme();
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Food');
  const [selectedMethod, setSelectedMethod] = useState('Card');

  const canSave = amount.trim().length > 0 && merchant.trim().length > 0;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.four, paddingBottom: BottomTabInset + insets.bottom + Spacing.six },
      ]}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <ThemedText type="small" themeColor="textSecondary">
            New transaction
          </ThemedText>
          <ThemedText type="subtitle">Add expense</ThemedText>
        </View>
        <ThemedView type="backgroundElement" style={styles.headerIcon}>
          <ReceiptText size={22} color={theme.text} strokeWidth={2.3} />
        </ThemedView>
      </View>

      <ThemedView type="backgroundElement" style={styles.amountCard}>
        <View style={styles.amountLabelRow}>
          <CircleDollarSign size={20} color={theme.textSecondary} strokeWidth={2.2} />
          <ThemedText type="small" themeColor="textSecondary">
            Amount spent
          </ThemedText>
        </View>
        <View style={styles.amountInputRow}>
          <ThemedText type="title" style={styles.currency}>
            $
          </ThemedText>
          <TextInput
            accessibilityLabel="Expense amount"
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={theme.textSecondary}
            keyboardType="decimal-pad"
            style={[styles.amountInput, { color: theme.text }]}
          />
        </View>
        <ThemedView type="backgroundSelected" style={styles.datePill}>
          <CalendarDays size={16} color={theme.text} strokeWidth={2.2} />
          <ThemedText type="smallBold">Today, June 27</ThemedText>
          <ChevronDown size={16} color={theme.textSecondary} strokeWidth={2.2} />
        </ThemedView>
      </ThemedView>

      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={styles.sectionHeader}>
          <ThemedText type="smallBold">Category</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Required
          </ThemedText>
        </View>
        <View style={styles.chipGrid}>
          {categories.map((category) => (
            <Pressable
              key={category.label}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedCategory === category.label }}
              onPress={() => setSelectedCategory(category.label)}
              style={({ pressed }) => [
                styles.categoryChip,
                {
                  backgroundColor: selectedCategory === category.label ? '#111827' : theme.backgroundSelected,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}>
              <View style={[styles.categoryDot, { backgroundColor: category.color }]} />
              <ThemedText
                type="smallBold"
                style={selectedCategory === category.label ? styles.activeChipText : undefined}
                themeColor={selectedCategory === category.label ? undefined : 'text'}>
                {category.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </ThemedView>

      <ThemedView type="backgroundElement" style={styles.card}>
        <View style={styles.inputGroup}>
          <ThemedText type="smallBold">Merchant or note</ThemedText>
          <TextInput
            accessibilityLabel="Merchant or note"
            value={merchant}
            onChangeText={setMerchant}
            placeholder="e.g. Freshmart groceries"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
          />
        </View>
        <View style={styles.inputGroup}>
          <ThemedText type="smallBold">Payment method</ThemedText>
          <View style={styles.methodRow}>
            {paymentMethods.map((method) => (
              <Pressable
                key={method}
                accessibilityRole="button"
                accessibilityState={{ selected: selectedMethod === method }}
                onPress={() => setSelectedMethod(method)}
                style={({ pressed }) => [
                  styles.methodChip,
                  {
                    backgroundColor: selectedMethod === method ? '#111827' : theme.backgroundSelected,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}>
                {selectedMethod === method ? <Check size={15} color="#FFFFFF" strokeWidth={2.6} /> : null}
                <ThemedText type="smallBold" style={selectedMethod === method ? styles.activeChipText : undefined}>
                  {method}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>
      </ThemedView>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save expense and go to history"
          accessibilityState={{ disabled: !canSave }}
          disabled={!canSave}
          onPress={() => router.push('/history')}
          style={({ pressed }) => [styles.primaryButton, { opacity: !canSave ? 0.42 : pressed ? 0.82 : 1 }]}>
          <Plus size={20} color="#FFFFFF" strokeWidth={2.5} />
          <ThemedText type="smallBold" style={styles.primaryButtonText}>
            Save expense
          </ThemedText>
        </Pressable>
        <ThemedView type="backgroundElement" style={styles.walletHint}>
          <WalletCards size={18} color={theme.textSecondary} strokeWidth={2.2} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.walletHintText}>
            This will update your monthly budget and category totals.
          </ThemedText>
        </ThemedView>
      </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  headerCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountCard: {
    borderRadius: 32,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  amountLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currency: {
    color: '#111827',
  },
  amountInput: {
    flex: 1,
    minHeight: 76,
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '800',
    paddingHorizontal: Spacing.two,
  },
  datePill: {
    minHeight: 44,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    alignSelf: 'flex-start',
  },
  card: {
    borderRadius: 28,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.three,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  categoryChip: {
    minHeight: 42,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  activeChipText: {
    color: '#FFFFFF',
  },
  inputGroup: {
    gap: Spacing.two,
  },
  input: {
    minHeight: 54,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
    fontWeight: '500',
  },
  methodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  methodChip: {
    minHeight: 42,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  actions: {
    gap: Spacing.three,
  },
  primaryButton: {
    minHeight: 56,
    borderRadius: 20,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    backgroundColor: '#111827',
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  walletHint: {
    borderRadius: 20,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  walletHintText: {
    flex: 1,
  },
});
