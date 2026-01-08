import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { Header } from '../../src/components/Header';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { useStore } from '../../src/store/useStore';

const FOCUS_PRESETS = [
  { label: '15 min', value: 15, color: COLORS.success },
  { label: '25 min', value: 25, color: COLORS.accentBlue },
  { label: '45 min', value: 45, color: COLORS.chartPurple },
  { label: '60 min', value: 60, color: COLORS.warning },
];

export default function FocusScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { focusSessions, addFocusSession } = useStore();
  
  const [selectedDuration, setSelectedDuration] = useState(25);
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const todaySessions = focusSessions.filter((s) => s.date === today);
  const totalMinutes = todaySessions.reduce((acc, s) => acc + s.completedDuration, 0);
  const completedSessions = todaySessions.filter((s) => s.completed).length;

  // Animation for the timer circle
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const startFocus = () => {
    router.push({
      pathname: '/focus-session',
      params: { duration: selectedDuration.toString() },
    });
  };

  return (
    <View style={styles.container}>
      <Header title="Focus" showSearch />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="time-outline" size={24} color={COLORS.accentBlue} />
            <Text style={styles.statValue}>{totalMinutes}</Text>
            <Text style={styles.statLabel}>Minutes today</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="checkmark-done-outline" size={24} color={COLORS.success} />
            <Text style={styles.statValue}>{completedSessions}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </View>
        </View>

        {/* Timer Circle */}
        <View style={styles.timerSection}>
          <Animated.View style={[styles.timerOuterRing, { transform: [{ scale: pulseAnim }] }]}>
            <View style={styles.timerInnerRing}>
              <View style={styles.timerCircle}>
                <Text style={styles.timerMinutes}>{selectedDuration}</Text>
                <Text style={styles.timerLabel}>minutes</Text>
              </View>
            </View>
          </Animated.View>
        </View>

        {/* Duration Presets */}
        <View style={styles.presetsContainer}>
          <Text style={styles.presetsTitle}>Select duration</Text>
          <View style={styles.presets}>
            {FOCUS_PRESETS.map((preset) => (
              <TouchableOpacity
                key={preset.value}
                style={[
                  styles.presetButton,
                  selectedDuration === preset.value && {
                    backgroundColor: preset.color + '20',
                    borderColor: preset.color,
                  },
                ]}
                onPress={() => setSelectedDuration(preset.value)}
              >
                <Text
                  style={[
                    styles.presetText,
                    selectedDuration === preset.value && { color: preset.color },
                  ]}
                >
                  {preset.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Start Button */}
        <TouchableOpacity style={styles.startButton} onPress={startFocus}>
          <Ionicons name="play" size={24} color={COLORS.textPrimary} />
          <Text style={styles.startButtonText}>Start Focus Session</Text>
        </TouchableOpacity>

        {/* Recent Sessions */}
        {todaySessions.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.sectionTitle}>Today's Sessions</Text>
            {todaySessions.map((session) => (
              <View key={session.id} style={styles.sessionItem}>
                <View style={styles.sessionIcon}>
                  <Ionicons 
                    name={session.completed ? 'checkmark-circle' : 'close-circle'} 
                    size={24} 
                    color={session.completed ? COLORS.success : COLORS.error} 
                  />
                </View>
                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionDuration}>
                    {session.completedDuration} min
                    {!session.completed && ` / ${session.duration} min`}
                  </Text>
                  <Text style={styles.sessionTime}>
                    {session.startTime} - {session.endTime}
                  </Text>
                </View>
                <View style={[
                  styles.sessionBadge,
                  { backgroundColor: session.completed ? COLORS.success + '20' : COLORS.error + '20' }
                ]}>
                  <Text style={[
                    styles.sessionBadgeText,
                    { color: session.completed ? COLORS.success : COLORS.error }
                  ]}>
                    {session.completed ? 'Completed' : 'Stopped'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Tips */}
        <View style={styles.tipCard}>
          <Ionicons name="bulb-outline" size={24} color={COLORS.warning} />
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Focus Tip</Text>
            <Text style={styles.tipText}>
              Try the Pomodoro technique: 25 minutes of focused work followed by a 5 minute break.
            </Text>
          </View>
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
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONT_SIZES.xxxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  timerSection: {
    alignItems: 'center',
    marginVertical: SPACING.xl,
  },
  timerOuterRing: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: COLORS.accentBlue + '10',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerInnerRing: {
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: COLORS.accentBlue + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: COLORS.cardBackground,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: COLORS.accentBlue,
  },
  timerMinutes: {
    fontSize: 56,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  timerLabel: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textMuted,
    marginTop: -4,
  },
  presetsContainer: {
    marginBottom: SPACING.lg,
  },
  presetsTitle: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  presets: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  presetButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.cardBackground,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.accentBlue,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.xl,
  },
  startButtonText: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  recentSection: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  sessionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBackground,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  sessionIcon: {
    marginRight: SPACING.md,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionDuration: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  sessionTime: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  sessionBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
  },
  sessionBadgeText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.warning + '10',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    gap: SPACING.md,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.warning,
    marginBottom: 4,
  },
  tipText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
