import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { Header } from '../../src/components/Header';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { useStore } from '../../src/store/useStore';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { habits, moodEntries, focusSessions } = useStore();

  // Calculate stats
  const totalHabits = habits.length;
  const totalMoodEntries = moodEntries.length;
  const totalFocusMinutes = focusSessions.reduce((acc, s) => acc + s.completedDuration, 0);
  const memberSince = format(new Date(), 'MMMM yyyy');

  const menuItems = [
    {
      icon: 'notifications-outline',
      label: 'Notifications',
      subtitle: 'Manage reminders',
      route: '/notifications',
    },
    {
      icon: 'settings-outline',
      label: 'Settings',
      subtitle: 'App preferences',
      route: '/settings',
    },
    {
      icon: 'help-circle-outline',
      label: 'Help & Support',
      subtitle: 'FAQ and contact',
      route: null,
    },
    {
      icon: 'information-circle-outline',
      label: 'About Pulse',
      subtitle: 'Version 1.0.0',
      route: null,
    },
  ];

  return (
    <View style={styles.container}>
      <Header title="Profile" showNotifications />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color={COLORS.accentBlue} />
            </View>
          </View>
          <Text style={styles.userName}>Pulse User</Text>
          <Text style={styles.memberSince}>Member since {memberSince}</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.success + '20' }]}>
              <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
            </View>
            <Text style={styles.statValue}>{totalHabits}</Text>
            <Text style={styles.statLabel}>Habits</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.warning + '20' }]}>
              <Ionicons name="happy" size={20} color={COLORS.warning} />
            </View>
            <Text style={styles.statValue}>{totalMoodEntries}</Text>
            <Text style={styles.statLabel}>Mood Logs</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.accentBlue + '20' }]}>
              <Ionicons name="timer" size={20} color={COLORS.accentBlue} />
            </View>
            <Text style={styles.statValue}>{totalFocusMinutes}</Text>
            <Text style={styles.statLabel}>Focus mins</Text>
          </View>
        </View>

        {/* Achievement Card */}
        <View style={styles.achievementCard}>
          <View style={styles.achievementHeader}>
            <Ionicons name="trophy" size={24} color={COLORS.warning} />
            <Text style={styles.achievementTitle}>Achievements</Text>
          </View>
          <View style={styles.achievementList}>
            <View style={styles.achievementBadge}>
              <View style={[styles.badgeIcon, { backgroundColor: COLORS.success + '20' }]}>
                <Ionicons name="rocket" size={18} color={COLORS.success} />
              </View>
              <Text style={styles.badgeName}>Getting Started</Text>
            </View>
            <View style={styles.achievementBadge}>
              <View style={[styles.badgeIcon, { backgroundColor: COLORS.textMuted + '20' }]}>
                <Ionicons name="flame" size={18} color={COLORS.textMuted} />
              </View>
              <Text style={[styles.badgeName, { color: COLORS.textMuted }]}>7-Day Streak</Text>
            </View>
            <View style={styles.achievementBadge}>
              <View style={[styles.badgeIcon, { backgroundColor: COLORS.textMuted + '20' }]}>
                <Ionicons name="star" size={18} color={COLORS.textMuted} />
              </View>
              <Text style={[styles.badgeName, { color: COLORS.textMuted }]}>Focus Master</Text>
            </View>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={() => item.route && router.push(item.route as any)}
              activeOpacity={item.route ? 0.7 : 1}
            >
              <View style={styles.menuLeft}>
                <View style={styles.menuIcon}>
                  <Ionicons name={item.icon as any} size={22} color={COLORS.textSecondary} />
                </View>
                <View>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appName}>Pulse</Text>
          <Text style={styles.appVersion}>Personal Insight & Habit Intelligence</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: SPACING.lg,
  },
  profileCard: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  avatarContainer: {
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.accentBlue + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  memberSince: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  statValue: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  achievementCard: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  achievementTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  achievementList: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  achievementBadge: {
    alignItems: 'center',
    flex: 1,
  },
  badgeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  badgeName: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  menuSection: {
    marginBottom: SPACING.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.cardBackground,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.cardBackgroundLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  menuSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  appName: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.accentBlue,
  },
  appVersion: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 4,
  },
});
