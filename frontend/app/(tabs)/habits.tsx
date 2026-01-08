import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { Header } from '../../src/components/Header';
import { HabitCard } from '../../src/components/HabitCard';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { useStore } from '../../src/store/useStore';

export default function HabitsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const { habits, toggleHabitCompletion } = useStore();
  
  const dateString = format(selectedDate, 'yyyy-MM-dd');
  const dayOfWeek = selectedDate.getDay();
  
  const filteredHabits = habits.filter((h) => h.targetDays.includes(dayOfWeek));
  const completedCount = filteredHabits.filter((h) => h.completedDates.includes(dateString)).length;

  // Generate week days
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <View style={styles.container}>
      <Header 
        title="Habits" 
        showSearch 
        rightAction={
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => router.push('/add-habit')}
          >
            <Ionicons name="add" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        }
      />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Week Calendar */}
        <View style={styles.weekCalendar}>
          {weekDays.map((date) => {
            const isSelected = isSameDay(date, selectedDate);
            const isToday = isSameDay(date, today);
            const dayHabits = habits.filter((h) => h.targetDays.includes(date.getDay()));
            const completedDayHabits = dayHabits.filter((h) => 
              h.completedDates.includes(format(date, 'yyyy-MM-dd'))
            ).length;
            const hasAllCompleted = dayHabits.length > 0 && completedDayHabits === dayHabits.length;
            
            return (
              <TouchableOpacity
                key={date.toISOString()}
                style={[
                  styles.dayItem,
                  isSelected && styles.dayItemSelected,
                ]}
                onPress={() => setSelectedDate(date)}
              >
                <Text style={[
                  styles.dayLabel,
                  isSelected && styles.dayLabelSelected,
                ]}>
                  {format(date, 'EEE').charAt(0)}
                </Text>
                <Text style={[
                  styles.dayNumber,
                  isSelected && styles.dayNumberSelected,
                  isToday && !isSelected && styles.dayNumberToday,
                ]}>
                  {format(date, 'd')}
                </Text>
                {hasAllCompleted && (
                  <View style={styles.completedDot} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected Date Info */}
        <View style={styles.dateInfo}>
          <Text style={styles.dateTitle}>
            {isSameDay(selectedDate, today) ? 'Today' : format(selectedDate, 'EEEE')}
          </Text>
          <Text style={styles.dateSubtitle}>
            {completedCount}/{filteredHabits.length} completed
          </Text>
        </View>

        {/* Habits List */}
        {filteredHabits.length > 0 ? (
          filteredHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              date={dateString}
              onToggle={() => toggleHabitCompletion(habit.id, dateString)}
              onPress={() => router.push(`/habit/${habit.id}`)}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No habits scheduled</Text>
            <Text style={styles.emptySubtitle}>Add habits for this day</Text>
            <TouchableOpacity 
              style={styles.addHabitButton}
              onPress={() => router.push('/add-habit')}
            >
              <Ionicons name="add" size={20} color={COLORS.textPrimary} />
              <Text style={styles.addHabitText}>Add Habit</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* All Habits Section */}
        {habits.length > 0 && (
          <>
            <View style={styles.allHabitsHeader}>
              <Text style={styles.sectionTitle}>All Habits</Text>
              <Text style={styles.habitCount}>{habits.length} habits</Text>
            </View>
            
            {habits.map((habit) => (
              <TouchableOpacity 
                key={habit.id}
                style={styles.allHabitItem}
                onPress={() => router.push(`/habit/${habit.id}`)}
              >
                <View style={[styles.habitIcon, { backgroundColor: habit.color + '20' }]}>
                  <Ionicons name={habit.icon as any} size={18} color={habit.color} />
                </View>
                <View style={styles.habitInfo}>
                  <Text style={styles.habitName}>{habit.name}</Text>
                  <Text style={styles.habitDays}>
                    {habit.targetDays.length === 7 
                      ? 'Every day' 
                      : `${habit.targetDays.length} days/week`}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            ))}
          </>
        )}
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
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.accentBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekCalendar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.sm,
  },
  dayItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
  dayItemSelected: {
    backgroundColor: COLORS.accentBlue,
  },
  dayLabel: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  dayLabelSelected: {
    color: COLORS.textPrimary,
  },
  dayNumber: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  dayNumberSelected: {
    color: COLORS.textPrimary,
  },
  dayNumberToday: {
    color: COLORS.accentBlue,
  },
  completedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
    marginTop: 4,
  },
  dateInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  dateTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  dateSubtitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textMuted,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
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
  addHabitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.accentBlue,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.lg,
  },
  addHabitText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  allHabitsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  habitCount: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
  },
  allHabitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBackground,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  habitIcon: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  habitInfo: {
    flex: 1,
  },
  habitName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  habitDays: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
