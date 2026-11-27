export type PandaMood =
  | 'idle'
  | 'focusing'
  | 'excited'
  | 'celebrating'
  | 'happy'
  | 'anxious'
  | 'sad'
  | 'sitting'
  | 'sleepy'
  | 'wiggling';

export type ThemeMode = 'light' | 'dark';

export type LayoutMode = 'full' | 'compact';

export type WidgetCorner = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export interface DayLog {
  solvedCount: number;
  goalAtTime: number;
  completed: boolean;
  lastUpdated: string;
}

export interface ReminderSettings {
  enabled: boolean;
  time: string; // "HH:MM" 24-hour format
  days: number[]; // 0 = Sun, 1 = Mon ... 6 = Sat
  lastNotifiedDate: string | null;
}

export interface TrackerState {
  dailyGoal: number;
  skillrackUrl: string;
  theme: ThemeMode;
  autoTheme?: boolean;
  layoutMode: LayoutMode;
  widgetCorner: WidgetCorner;
  soundEnabled: boolean;
  dailyLogs: Record<string, DayLog>;
  bestStreak: number;
  reminder: ReminderSettings;
}

export interface WeekDayItem {
  dateKey: string;
  label: string;
  dayNumber: number;
  solvedCount: number;
  goal: number;
  completed: boolean;
  isToday: boolean;
  isFuture: boolean;
}
