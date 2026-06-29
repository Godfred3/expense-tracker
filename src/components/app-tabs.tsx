import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Clock, House, PlusCircle, User } from 'lucide-react-native';
import type { ComponentType } from 'react';
import { Pressable, StyleSheet, View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Colors, Spacing } from '@/constants/theme';

type LucideIcon = ComponentType<{ color?: string; size?: number; strokeWidth?: number }>;

type TabButtonProps = TabTriggerSlotProps & {
  icon: LucideIcon;
  label: string;
};

const tabs = [
  {
    name: 'home',
    href: '/',
    label: 'Home',
    icon: House,
  },
  {
    name: 'add',
    href: '/add',
    label: 'Add',
    icon: PlusCircle,
  },
  {
    name: 'history',
    href: '/history',
    label: 'History',
    icon: Clock,
  },
  {
    name: 'profile',
    href: '/profile',
    label: 'Profile',
    icon: User,
  },
];

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={styles.tabSlot} />
      <TabList asChild>
        <CustomTabList>
          {tabs.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton icon={tab.icon} label={tab.label} />
            </TabTrigger>
          ))}
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ icon: Icon, label, isFocused, ...props }: TabButtonProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const tintColor = isFocused ? colors.text : colors.textSecondary;

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityState={{ selected: isFocused }}
      style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}>
      <Icon color={tintColor} size={26} strokeWidth={isFocused ? 2.5 : 1.75} />
      <ThemedText
        type={isFocused ? 'smallBold' : 'small'}
        themeColor={isFocused ? 'text' : 'textSecondary'}
        style={styles.tabLabel}>
        {label}
      </ThemedText>
      <View style={[styles.activeIndicator, isFocused && styles.activeIndicatorVisible]} />
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const insets = useSafeAreaInsets();

  return (
    <View {...props} style={[styles.tabListContainer, { paddingBottom: insets.bottom + Spacing.two }]}>
      <ThemedView type="background" style={styles.innerContainer}>
        {props.children}
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabSlot: {
    height: '100%',
  },
  tabListContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
  },
  innerContainer: {
    minHeight: 96,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-around',
    paddingTop: Spacing.three,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 18,
  },
  tabButton: {
    minWidth: 64,
    minHeight: 72,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: Spacing.half,
  },
  tabLabel: {
    textAlign: 'center',
  },
  activeIndicator: {
    width: 54,
    height: 7,
    borderRadius: 999,
    marginTop: Spacing.three,
    backgroundColor: 'transparent',
  },
  activeIndicatorVisible: {
    backgroundColor: '#000000',
  },
  pressed: {
    opacity: 0.72,
  },
});
