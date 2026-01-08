import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

interface MoodSelectorProps {
  selectedMood: number | null;
  onSelectMood: (mood: number) => void;
}

const moods = [
  { value: 1, icon: 'sad', label: 'Terrible', color: COLORS.moodTerrible },
  { value: 2, icon: 'sad-outline', label: 'Bad', color: COLORS.moodBad },
  { value: 3, icon: 'remove-circle-outline', label: 'Okay', color: COLORS.moodNeutral },
  { value: 4, icon: 'happy-outline', label: 'Good', color: COLORS.moodGood },
  { value: 5, icon: 'happy', label: 'Great', color: COLORS.moodGreat },
];

export function MoodSelector({ selectedMood, onSelectMood }: MoodSelectorProps) {
  return (
    <View style={styles.container}>
      {moods.map((mood) => (
        <TouchableOpacity
          key={mood.value}
          style={[
            styles.moodButton,
            selectedMood === mood.value && {
              backgroundColor: mood.color + '20',
              borderColor: mood.color,
            },
          ]}
          onPress={() => onSelectMood(mood.value)}
        >
          <Ionicons
            name={mood.icon as any}
            size={32}
            color={selectedMood === mood.value ? mood.color : COLORS.textMuted}
          />
          <Text
            style={[
              styles.label,
              selectedMood === mood.value && { color: mood.color },
            ]}
          >
            {mood.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  moodButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.cardBackground,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  label: {
    marginTop: SPACING.xs,
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
});
