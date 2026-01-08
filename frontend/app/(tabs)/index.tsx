import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { Header } from '../../src/components/Header';
import { HabitCard } from '../../src/components/HabitCard';
import { StatCard } from '../../src/components/StatCard';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { useStore } from '../../src/store/useStore';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);
  
  const { habits, toggleHabitCompletion, moodEntries, focusSessions, loadData } = useStore();
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayHabits = habits.filter((h) => {
    const dayOfWeek = new Date().getDay();
    return h.targetDays.includes(dayOfWeek);
  });
  
  const completedToday = todayHabits.filter((h) => h.completedDates.includes(today)).length;
  const progress = todayHabits.length > 0 ? (completedToday / todayHabits.length) * 100 : 0;
  
  const todayMood = moodEntries.find((m) => m.date === today);
  const todaySessions = focusSessions.filter((s) => s.date === today);
  const totalFocusMinutes = todaySessions.reduce((acc, s) => acc + s.completedDuration, 0);

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const getMoodEmoji = (mood: number) => {
    const emojis = ['', 'sad', 'sad-outline', 'remove-circle-outline', 'happy-outline', 'happy'];
    return emojis[mood];
  };

  const getMoodColor = (mood: number) => {
    const colors = ['', COLORS.moodTerrible, COLORS.moodBad, COLORS.moodNeutral, COLORS.moodGood, COLORS.moodGreat];
    return colors[mood];
  };

  return (
    <View style={styles.container}>
      <Header title="Pulse" showSearch showNotifications />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={COLORS.accentBlue}
          />
        }
      >
        {/* Greeting */}
        <View style={styles.greetingSection}>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.date}>{format(new Date(), 'EEEE, MMMM d')}</Text>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <StatCard 
            title="Habits" 
            value={`${completedToday}/${todayHabits.length}`}
            subtitle="completed"
            icon="checkmark-circle"
            iconColor={COLORS.success}
          />
          <View style={{ width: SPACING.md }} />
          <StatCard 
            title="Focus" 
            value={`${totalFocusMinutes}m`}
            subtitle="today"
            icon="timer"
            iconColor={COLORS.accentBlue}
          />
        </View>

        {/* Progress Ring */}
        <View style={styles.progressCard}>
          <View style={styles.progressContent}>
            <View style={styles.progressLeft}>
              <Text style={styles.progressTitle}>Today's Progress</Text>
              <Text style={styles.progressSubtitle}>
                {completedToday === todayHabits.length && todayHabits.length > 0
                  ? "You're all done! Great job!"
                  : `${todayHabits.length - completedToday} habits remaining`}
              </Text>
            </View>
            <View style={styles.progressRing}>
              <View style={[styles.progressCircle, { borderColor: COLORS.accentBlue }]}>
                <Text style={styles.progressPercent}>{Math.round(progress)}%</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Mood Check-in */}
        <TouchableOpacity 
          style={styles.moodCard}
          onPress={() => router.push('/mood-checkin')}
          activeOpacity={0.8}
        >
          <View style={styles.moodContent}>
            {todayMood ? (
              <>
                <View style={[styles.moodIcon, { backgroundColor: getMoodColor(todayMood.mood) + '20' }]}>
                  <Ionicons name={getMoodEmoji(todayMood.mood) as any} size={24} color={getMoodColor(todayMood.mood)} />
                </View>
                <View style={styles.moodInfo}>
                  <Text style={styles.moodTitle}>Today's Mood</Text>
                  <Text style={styles.moodNote}>{todayMood.note || 'Logged'}</Text>
                </View>
              </>
            ) : (
              <>
                <View style={[styles.moodIcon, { backgroundColor: COLORS.accentBlue + '20' }]}>
                  <Ionicons name="add" size={24} color={COLORS.accentBlue} />
                </View>
                <View style={styles.moodInfo}>
                  <Text style={styles.moodTitle}>How are you feeling?</Text>
                  <Text style={styles.moodNote}>Tap to check in</Text>
                </View>
              </>
            )}
            <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
          </View>
        </TouchableOpacity>

        {/* Today's Habits */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Habits</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/habits')}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {todayHabits.slice(0, 4).map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            onToggle={() => toggleHabitCompletion(habit.id, today)}
            onPress={() => router.push(`/habit/${habit.id}`)}
          />
        ))}

        {todayHabits.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="leaf-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No habits for today</Text>
            <Text style={styles.emptySubtitle}>Add habits to start tracking</Text>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={[styles.quickAction, { backgroundColor: COLORS.accentBlue + '15' }]}
            onPress={() => router.push('/focus-session')}
          >
            <Ionicons name="timer-outline" size={24} color={COLORS.accentBlue} />
            <Text style={[styles.quickActionText, { color: COLORS.accentBlue }]}>Start Focus</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.quickAction, { backgroundColor: COLORS.success + '15' }]}
            onPress={() => router.push('/add-habit')}
          >
            <Ionicons name="add" size={24} color={COLORS.success} />
            <Text style={[styles.quickActionText, { color: COLORS.success }]}>New Habit</Text>
          </TouchableOpacity>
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
  greetingSection: {
    marginBottom: SPACING.lg,
  },
  greeting: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  date: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.textMuted,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  progressCard: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  progressContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressLeft: {
    flex: 1,
  },
  progressTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  progressSubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textMuted,
  },
  progressRing: {
    marginLeft: SPACING.md,
  },
  progressCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressPercent: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  moodCard: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  moodContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodIcon: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  moodInfo: {
    flex: 1,
  },
  moodTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  moodNote: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  seeAll: {
    fontSize: FONT_SIZES.md,
    color: COLORS.accentBlue,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  emptySubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  quickAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  quickActionText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
});
