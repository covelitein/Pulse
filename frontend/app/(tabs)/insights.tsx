import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, subDays, startOfWeek, addDays } from 'date-fns';
import { BarChart, LineChart } from 'react-native-gifted-charts';
import { Header } from '../../src/components/Header';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../src/constants/theme';
import { useStore } from '../../src/store/useStore';

const { width } = Dimensions.get('window');

type TabType = 'habits' | 'mood' | 'focus';

export default function InsightsScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabType>('habits');
  
  const { habits, moodEntries, focusSessions } = useStore();

  // Generate last 7 days data
  const getLast7Days = () => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date,
        dateStr: format(date, 'yyyy-MM-dd'),
        label: format(date, 'EEE').charAt(0),
      };
    });
  };

  const last7Days = getLast7Days();

  // Habit completion data
  const habitData = last7Days.map((day) => {
    const dayOfWeek = day.date.getDay();
    const dayHabits = habits.filter((h) => h.targetDays.includes(dayOfWeek));
    const completed = dayHabits.filter((h) => h.completedDates.includes(day.dateStr)).length;
    const rate = dayHabits.length > 0 ? (completed / dayHabits.length) * 100 : 0;
    return {
      value: Math.round(rate),
      label: day.label,
      frontColor: rate >= 80 ? COLORS.success : rate >= 50 ? COLORS.warning : COLORS.error,
    };
  });

  // Mood data
  const moodData = last7Days.map((day) => {
    const entry = moodEntries.find((m) => m.date === day.dateStr);
    return {
      value: entry ? entry.mood : 0,
      label: day.label,
      dataPointColor: entry ? COLORS.accentBlue : COLORS.textMuted,
    };
  });

  // Focus data
  const focusData = last7Days.map((day) => {
    const sessions = focusSessions.filter((s) => s.date === day.dateStr);
    const totalMinutes = sessions.reduce((acc, s) => acc + s.completedDuration, 0);
    return {
      value: totalMinutes,
      label: day.label,
      frontColor: COLORS.chartPurple,
    };
  });

  // Calculate averages
  const avgHabitCompletion = Math.round(
    habitData.reduce((acc, d) => acc + d.value, 0) / habitData.length
  );
  const avgMood = (
    moodData.filter((d) => d.value > 0).reduce((acc, d) => acc + d.value, 0) / 
    Math.max(moodData.filter((d) => d.value > 0).length, 1)
  ).toFixed(1);
  const totalFocusMinutes = focusData.reduce((acc, d) => acc + d.value, 0);

  // Insights generation
  const generateInsights = () => {
    const insights = [];
    
    if (avgHabitCompletion >= 80) {
      insights.push({
        icon: 'trophy',
        color: COLORS.success,
        text: `Excellent week! You completed ${avgHabitCompletion}% of your habits.`,
      });
    } else if (avgHabitCompletion < 50) {
      insights.push({
        icon: 'alert-circle',
        color: COLORS.warning,
        text: `Your habit completion was ${avgHabitCompletion}% this week. Try setting smaller goals.`,
      });
    }

    if (parseFloat(avgMood) >= 4) {
      insights.push({
        icon: 'happy',
        color: COLORS.moodGreat,
        text: 'Your mood has been great this week! Keep doing what works.',
      });
    }

    if (totalFocusMinutes >= 300) {
      insights.push({
        icon: 'timer',
        color: COLORS.accentBlue,
        text: `You focused for ${totalFocusMinutes} minutes this week. Great productivity!`,
      });
    }

    // Correlation insight
    const highMoodDays = moodData.filter((d) => d.value >= 4).length;
    const highHabitDays = habitData.filter((d) => d.value >= 80).length;
    if (highMoodDays > 0 && highHabitDays > 0) {
      insights.push({
        icon: 'analytics',
        color: COLORS.chartPurple,
        text: `On days with 80%+ habit completion, your mood tends to be higher.`,
      });
    }

    return insights.length > 0 ? insights : [{
      icon: 'information-circle',
      color: COLORS.accentBlue,
      text: 'Keep tracking your habits, mood, and focus to see personalized insights!',
    }];
  };

  const insights = generateInsights();

  const renderTabContent = () => {
    switch (activeTab) {
      case 'habits':
        return (
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Habit Completion Rate</Text>
            <Text style={styles.chartSubtitle}>Last 7 days</Text>
            <BarChart
              data={habitData}
              width={width - SPACING.lg * 4}
              height={180}
              barWidth={28}
              spacing={18}
              roundedTop
              roundedBottom
              xAxisThickness={0}
              yAxisThickness={0}
              yAxisTextStyle={{ color: COLORS.textMuted, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: COLORS.textMuted, fontSize: 12 }}
              noOfSections={4}
              maxValue={100}
              hideRules
              backgroundColor={COLORS.cardBackground}
            />
            <View style={styles.statSummary}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{avgHabitCompletion}%</Text>
                <Text style={styles.statLabel}>Avg completion</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{habits.length}</Text>
                <Text style={styles.statLabel}>Active habits</Text>
              </View>
            </View>
          </View>
        );
      
      case 'mood':
        return (
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Mood Trend</Text>
            <Text style={styles.chartSubtitle}>Last 7 days (1-5 scale)</Text>
            <LineChart
              data={moodData.map(d => ({ ...d, value: d.value || 0 }))}
              width={width - SPACING.lg * 4}
              height={180}
              spacing={36}
              thickness={3}
              color={COLORS.accentBlue}
              maxValue={5}
              noOfSections={5}
              hideDataPoints={false}
              dataPointsColor={COLORS.accentBlue}
              dataPointsRadius={5}
              xAxisThickness={0}
              yAxisThickness={0}
              yAxisTextStyle={{ color: COLORS.textMuted, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: COLORS.textMuted, fontSize: 12 }}
              hideRules
              curved
              backgroundColor={COLORS.cardBackground}
            />
            <View style={styles.statSummary}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{avgMood}</Text>
                <Text style={styles.statLabel}>Avg mood</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{moodEntries.length}</Text>
                <Text style={styles.statLabel}>Total check-ins</Text>
              </View>
            </View>
          </View>
        );
      
      case 'focus':
        return (
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Focus Time</Text>
            <Text style={styles.chartSubtitle}>Minutes per day</Text>
            <BarChart
              data={focusData}
              width={width - SPACING.lg * 4}
              height={180}
              barWidth={28}
              spacing={18}
              roundedTop
              roundedBottom
              xAxisThickness={0}
              yAxisThickness={0}
              yAxisTextStyle={{ color: COLORS.textMuted, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: COLORS.textMuted, fontSize: 12 }}
              noOfSections={4}
              hideRules
              backgroundColor={COLORS.cardBackground}
            />
            <View style={styles.statSummary}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{totalFocusMinutes}</Text>
                <Text style={styles.statLabel}>Total minutes</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {focusSessions.filter(s => s.completed).length}
                </Text>
                <Text style={styles.statLabel}>Completed sessions</Text>
              </View>
            </View>
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      <Header title="Insights" />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Tab Selector */}
        <View style={styles.tabContainer}>
          {(['habits', 'mood', 'focus'] as TabType[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tab,
                activeTab === tab && styles.tabActive,
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[
                styles.tabText,
                activeTab === tab && styles.tabTextActive,
              ]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Chart */}
        {renderTabContent()}

        {/* Insights Section */}
        <View style={styles.insightsSection}>
          <Text style={styles.sectionTitle}>Weekly Insights</Text>
          {insights.map((insight, index) => (
            <View key={index} style={styles.insightCard}>
              <View style={[styles.insightIcon, { backgroundColor: insight.color + '20' }]}>
                <Ionicons name={insight.icon as any} size={20} color={insight.color} />
              </View>
              <Text style={styles.insightText}>{insight.text}</Text>
            </View>
          ))}
        </View>

        {/* Correlation Card */}
        <View style={styles.correlationCard}>
          <Ionicons name="git-network-outline" size={24} color={COLORS.accentBlue} />
          <View style={styles.correlationContent}>
            <Text style={styles.correlationTitle}>Habit-Mood Correlation</Text>
            <Text style={styles.correlationText}>
              Track more data to see how your habits affect your mood and focus.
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
  },
  tabActive: {
    backgroundColor: COLORS.accentBlue,
  },
  tabText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: COLORS.textPrimary,
  },
  chartContainer: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  chartTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginBottom: SPACING.lg,
  },
  statSummary: {
    flexDirection: 'row',
    marginTop: SPACING.lg,
    gap: SPACING.lg,
  },
  statItem: {
    flex: 1,
  },
  statValue: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  insightsSection: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.md,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.cardBackground,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  insightIcon: {
    width: 40,
    height: 40,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightText: {
    flex: 1,
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  correlationCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.accentBlue + '10',
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    gap: SPACING.md,
  },
  correlationContent: {
    flex: 1,
  },
  correlationTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.accentBlue,
    marginBottom: 4,
  },
  correlationText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
