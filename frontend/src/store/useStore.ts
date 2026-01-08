import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  frequency: 'daily' | 'weekly';
  targetDays: number[];
  completedDates: string[];
  createdAt: string;
  streak: number;
}

export interface MoodEntry {
  id: string;
  mood: 1 | 2 | 3 | 4 | 5;
  note: string;
  date: string;
  time: string;
}

export interface FocusSession {
  id: string;
  duration: number;
  completedDuration: number;
  date: string;
  startTime: string;
  endTime: string;
  type: 'work' | 'break';
  completed: boolean;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'reminder' | 'insight' | 'achievement' | 'tip';
  read: boolean;
  createdAt: string;
}

interface AppState {
  // Habits
  habits: Habit[];
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'streak' | 'completedDates'>) => void;
  toggleHabitCompletion: (habitId: string, date: string) => void;
  deleteHabit: (habitId: string) => void;
  
  // Moods
  moodEntries: MoodEntry[];
  addMoodEntry: (entry: Omit<MoodEntry, 'id'>) => void;
  
  // Focus
  focusSessions: FocusSession[];
  addFocusSession: (session: Omit<FocusSession, 'id'>) => void;
  
  // Notifications
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  
  // Persistence
  loadData: () => Promise<void>;
  saveData: () => Promise<void>;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

const defaultHabits: Habit[] = [
  {
    id: '1',
    name: 'Morning Meditation',
    icon: 'leaf',
    color: '#22C55E',
    frequency: 'daily',
    targetDays: [0, 1, 2, 3, 4, 5, 6],
    completedDates: [],
    createdAt: new Date().toISOString(),
    streak: 0,
  },
  {
    id: '2',
    name: 'Exercise',
    icon: 'barbell',
    color: '#F59E0B',
    frequency: 'daily',
    targetDays: [1, 2, 3, 4, 5],
    completedDates: [],
    createdAt: new Date().toISOString(),
    streak: 0,
  },
  {
    id: '3',
    name: 'Read 30 mins',
    icon: 'book',
    color: '#8B5CF6',
    frequency: 'daily',
    targetDays: [0, 1, 2, 3, 4, 5, 6],
    completedDates: [],
    createdAt: new Date().toISOString(),
    streak: 0,
  },
  {
    id: '4',
    name: 'Sleep 7+ hours',
    icon: 'moon',
    color: '#3B82F6',
    frequency: 'daily',
    targetDays: [0, 1, 2, 3, 4, 5, 6],
    completedDates: [],
    createdAt: new Date().toISOString(),
    streak: 0,
  },
];

const defaultNotifications: Notification[] = [
  {
    id: '1',
    title: 'Welcome to Pulse!',
    message: 'Start tracking your habits, mood, and focus to unlock personal insights.',
    type: 'tip',
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Time to check in',
    message: "How are you feeling today? Take a moment to log your mood.",
    type: 'reminder',
    read: false,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '3',
    title: 'Weekly Insight',
    message: 'You completed 85% of your habits this week. Great progress!',
    type: 'insight',
    read: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const useStore = create<AppState>((set, get) => ({
  habits: defaultHabits,
  moodEntries: [],
  focusSessions: [],
  notifications: defaultNotifications,
  
  addHabit: (habit) => {
    const newHabit: Habit = {
      ...habit,
      id: generateId(),
      createdAt: new Date().toISOString(),
      streak: 0,
      completedDates: [],
    };
    set((state) => ({ habits: [...state.habits, newHabit] }));
    get().saveData();
  },
  
  toggleHabitCompletion: (habitId, date) => {
    set((state) => ({
      habits: state.habits.map((habit) => {
        if (habit.id !== habitId) return habit;
        const isCompleted = habit.completedDates.includes(date);
        const completedDates = isCompleted
          ? habit.completedDates.filter((d) => d !== date)
          : [...habit.completedDates, date];
        return { ...habit, completedDates };
      }),
    }));
    get().saveData();
  },
  
  deleteHabit: (habitId) => {
    set((state) => ({
      habits: state.habits.filter((h) => h.id !== habitId),
    }));
    get().saveData();
  },
  
  addMoodEntry: (entry) => {
    const newEntry: MoodEntry = {
      ...entry,
      id: generateId(),
    };
    set((state) => ({ moodEntries: [newEntry, ...state.moodEntries] }));
    get().saveData();
  },
  
  addFocusSession: (session) => {
    const newSession: FocusSession = {
      ...session,
      id: generateId(),
    };
    set((state) => ({ focusSessions: [newSession, ...state.focusSessions] }));
    get().saveData();
  },
  
  addNotification: (notification) => {
    const newNotification: Notification = {
      ...notification,
      id: generateId(),
      createdAt: new Date().toISOString(),
      read: false,
    };
    set((state) => ({
      notifications: [newNotification, ...state.notifications],
    }));
    get().saveData();
  },
  
  markNotificationRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
    get().saveData();
  },
  
  markAllNotificationsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    }));
    get().saveData();
  },
  
  loadData: async () => {
    try {
      const data = await AsyncStorage.getItem('pulse-app-data');
      if (data) {
        const parsed = JSON.parse(data);
        set({
          habits: parsed.habits || defaultHabits,
          moodEntries: parsed.moodEntries || [],
          focusSessions: parsed.focusSessions || [],
          notifications: parsed.notifications || defaultNotifications,
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  },
  
  saveData: async () => {
    try {
      const state = get();
      await AsyncStorage.setItem(
        'pulse-app-data',
        JSON.stringify({
          habits: state.habits,
          moodEntries: state.moodEntries,
          focusSessions: state.focusSessions,
          notifications: state.notifications,
        })
      );
    } catch (error) {
      console.error('Error saving data:', error);
    }
  },
}));
