import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Clock, House, PlusCircle } from 'lucide-react-native';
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
] as const;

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
  const selectedBackground = isFocused ? colors.backgroundElement : 'transparent';

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityState={{ selected: isFocused }}
      style={({ pressed }) => [
        styles.tabButton,
        { backgroundColor: selectedBackground },
        pressed && styles.pressed,
      ]}>
      <Icon color={tintColor} size={24} strokeWidth={isFocused ? 2.25 : 1.75} />
      <ThemedText
        type={isFocused ? 'smallBold' : 'small'}
        themeColor={isFocused ? 'text' : 'textSecondary'}
        style={styles.tabLabel}>
        {label}
      </ThemedText>
      <View style={[styles.activeIndicator, isFocused && { backgroundColor: tintColor }]} />
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const insets = useSafeAreaInsets();

  return (
    <View {...props} style={[styles.tabListContainer, { paddingBottom: insets.bottom + Spacing.two }]}>
      <ThemedView
        type="background"
        style={[
          styles.innerContainer,
          {
            borderColor: colors.backgroundElement,
            boxShadow:
              scheme === 'dark'
                ? '0 8px 22px rgba(255, 255, 255, 0.04)'
                : '0 10px 28px rgba(0, 0, 0, 0.08)',
          },
        ]}>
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
    left: Spacing.four,
    right: Spacing.four,
    bottom: 0,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: 360,
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 30,
    borderCurve: 'continuous',
  },
  tabButton: {
    minWidth: 66,
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.half,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.two,
    borderRadius: 18,
    borderCurve: 'continuous',
  },
  tabLabel: {
    textAlign: 'center',
  },
  activeIndicator: {
    width: 28,
    height: 3,
    borderRadius: 999,
    marginTop: Spacing.one,
    backgroundColor: 'transparent',
  },
  pressed: {
    opacity: 0.72,
  },
});
