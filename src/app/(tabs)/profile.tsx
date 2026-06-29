import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

const settings = ['Monthly budget', 'Categories', 'Export data'];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ThemedView style={styles.screen}>
      <View
        style={[
          styles.content,
          { paddingTop: insets.top + Spacing.four, paddingBottom: BottomTabInset + insets.bottom + Spacing.six },
        ]}>
        <ThemedView type="backgroundElement" style={styles.profileCard}>
          <View style={styles.avatar}>
            <ThemedText type="subtitle" style={styles.avatarText}>
              A
            </ThemedText>
          </View>
          <View>
            <ThemedText type="subtitle">Account</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Personal expense tracker
            </ThemedText>
          </View>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.settingsCard}>
          {settings.map((item) => (
            <Pressable key={item} style={({ pressed }) => [styles.settingRow, pressed && styles.pressed]}>
              <ThemedText type="default">{item}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Edit
              </ThemedText>
            </Pressable>
          ))}
        </ThemedView>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  profileCard: {
    borderRadius: 28,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
  },
  avatarText: {
    color: '#ffffff',
  },
  settingsCard: {
    borderRadius: 28,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  settingRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.72,
  },
});
