import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { Habit } from '../store/useStore';
import { format } from 'date-fns';

interface HabitCardProps {
  habit: Habit;
  onToggle: () => void;
  onPress: () => void;
  date?: string;
}

export function HabitCard({ habit, onToggle, onPress, date }: HabitCardProps) {
  const today = date || format(new Date(), 'yyyy-MM-dd');
  const isCompleted = habit.completedDates.includes(today);
  
  // Calculate streak
  const calculateStreak = () => {
    let streak = 0;
    const sortedDates = [...habit.completedDates].sort().reverse();
    const todayDate = new Date();
    
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(todayDate);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = format(checkDate, 'yyyy-MM-dd');
      
      if (sortedDates.includes(dateStr)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  };

  const streak = calculateStreak();

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.left}>
        <View style={[styles.iconContainer, { backgroundColor: habit.color + '20' }]}>
          <Ionicons name={habit.icon as any} size={20} color={habit.color} />
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{habit.name}</Text>
          {streak > 0 && (
            <View style={styles.streakContainer}>
              <Ionicons name="flame" size={12} color={COLORS.warning} />
              <Text style={styles.streakText}>{streak} day streak</Text>
            </View>
          )}
        </View>
      </View>
      
      <TouchableOpacity 
        style={[
          styles.checkbox,
          isCompleted && { backgroundColor: habit.color, borderColor: habit.color }
        ]}
        onPress={onToggle}
      >
        {isCompleted && (
          <Ionicons name="checkmark" size={16} color={COLORS.textPrimary} />
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.cardBackground,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
