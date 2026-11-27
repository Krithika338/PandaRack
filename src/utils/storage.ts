import { DayLog, TrackerState, WeekDayItem } from '../types/tracker';

const STORAGE_KEY = 'pandarack_tracker_v1';

export const DEFAULT_SKILLRACK_URL = 'https://www.skillrack.com/';

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(date: Date, delta: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + delta);
  return copy;
}

export function isIstDarkTime(now: Date = new Date()): boolean {
  const istMs = now.getTime() + 330 * 60 * 1000;
  const istHour = new Date(istMs).getUTCHours();
  return istHour >= 18 || istHour < 6;
}

export function getTimeLeftToday(now: Date = new Date()): {
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  label: string;
} {
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const totalMs = Math.max(0, endOfDay.getTime() - now.getTime());
  const totalSec = Math.floor(totalMs / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  const label = hours > 0 ? `${hh}h ${mm}m` : `${mm}m ${ss}s`;

  return { hours, minutes, seconds, totalMs, label };
}

export function hasMissedStreak(
  dailyLogs: Record<string, DayLog>,
  currentStreak: number,
  bestStreak: number,
  today: Date = new Date()
): boolean {
  const todayKey = getLocalDateKey(today);
  if (dailyLogs[todayKey]?.completed || (dailyLogs[todayKey]?.solvedCount ?? 0) > 0) {
    return false;
  }
  if (currentStreak > 0) return false;
  const yesterdayKey = getLocalDateKey(addDays(today, -1));
  const hadPastActivity = bestStreak > 0 || Object.keys(dailyLogs).length > 0;
  return hadPastActivity && !dailyLogs[yesterdayKey]?.completed;
}

export function getDefaultState(): TrackerState {
  return {
    dailyGoal: 2,
    skillrackUrl: DEFAULT_SKILLRACK_URL,
    theme: isIstDarkTime() ? 'dark' : 'light',
    autoTheme: true,
    layoutMode: 'compact',
    widgetCorner: 'bottom-right',
    soundEnabled: true,
    dailyLogs: {},
    bestStreak: 0,
    reminder: {
      enabled: false,
      time: '19:30',
      days: [1, 2, 3, 4, 5, 6, 0],
      lastNotifiedDate: null,
    },
  };
}

export function loadTrackerState(): TrackerState {
  const fallback = getDefaultState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<TrackerState>;
    return {
      ...fallback,
      ...parsed,
      reminder: {
        ...fallback.reminder,
        ...(parsed.reminder ?? {}),
      },
      dailyLogs: parsed.dailyLogs ?? {},
    };
  } catch {
    return fallback;
  }
}

export function saveTrackerState(state: TrackerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function computeStreaks(
  dailyLogs: Record<string, DayLog>,
  storedBest: number,
  today: Date = new Date()
): { currentStreak: number; bestStreak: number; totalSolved: number; completedDays: number } {
  const todayKey = getLocalDateKey(today);
  const yesterdayKey = getLocalDateKey(addDays(today, -1));

  let currentStreak = 0;
  let cursor = dailyLogs[todayKey]?.completed
    ? today
    : dailyLogs[yesterdayKey]?.completed
      ? addDays(today, -1)
      : null;

  while (cursor) {
    const key = getLocalDateKey(cursor);
    if (dailyLogs[key]?.completed) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  // Compute historical max streak from sorted completed keys
  const completedKeys = Object.entries(dailyLogs)
    .filter(([, log]) => log.completed)
    .map(([k]) => k)
    .sort();

  let maxRun = 0;
  let run = 0;
  let prevTime: number | null = null;

  for (const key of completedKeys) {
    const [y, m, d] = key.split('-').map(Number);
    const t = new Date(y, m - 1, d).getTime();
    if (prevTime !== null && Math.round((t - prevTime) / 86400000) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > maxRun) maxRun = run;
    prevTime = t;
  }

  let totalSolved = 0;
  for (const log of Object.values(dailyLogs)) {
    totalSolved += log.solvedCount || 0;
  }

  return {
    currentStreak,
    bestStreak: Math.max(storedBest, currentStreak, maxRun),
    totalSolved,
    completedDays: completedKeys.length,
  };
}

export function getCurrentWeekItems(
  dailyLogs: Record<string, DayLog>,
  dailyGoal: number,
  today: Date = new Date()
): WeekDayItem[] {
  const dayOfWeek = today.getDay(); // 0=Sun..6=Sat
  const offsetToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = addDays(today, offsetToMonday);
  const todayKey = getLocalDateKey(today);
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return labels.map((label, idx) => {
    const d = addDays(monday, idx);
    const dateKey = getLocalDateKey(d);
    const log = dailyLogs[dateKey];
    const isFuture = dateKey > todayKey;
    return {
      dateKey,
      label,
      dayNumber: d.getDate(),
      solvedCount: log?.solvedCount ?? 0,
      goal: log?.goalAtTime ?? dailyGoal,
      completed: Boolean(log?.completed),
      isToday: dateKey === todayKey,
      isFuture,
    };
  });
}

export function sanitizeSkillrackUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return DEFAULT_SKILLRACK_URL;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function playCelebrationChime(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6 pastel chime
    const now = ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.36);
    });
  } catch {
    // Ignore audio context block
  }
}

export function downloadReminderIcs(time: string, days: number[], skillrackUrl: string): void {
  const [hh, mm] = time.split(':').map((v) => parseInt(v, 10) || 0);
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0);
  if (start < now) start.setDate(start.getDate() + 1);

  const pad = (n: number) => String(n).padStart(2, '0');
  const dtStart = `${start.getFullYear()}${pad(start.getMonth() + 1)}${pad(start.getDate())}T${pad(hh)}${pad(mm)}00`;
  const end = new Date(start.getTime() + 15 * 60000);
  const dtEnd = `${end.getFullYear()}${pad(end.getMonth() + 1)}${pad(end.getDate())}T${pad(end.getHours())}${pad(end.getMinutes())}00`;

  const dayMap = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const byDay = (days.length > 0 ? days : [1, 2, 3, 4, 5, 6, 0])
    .map((d) => dayMap[d])
    .join(',');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PandaRack//Skillrack Reminder//EN',
    'BEGIN:VEVENT',
    `UID:pandarack-${Date.now()}@local`,
    `DTSTAMP:${dtStart}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
    'SUMMARY:Skillrack Practice with PandaRack',
    `DESCRIPTION:Keep your coding streak warm! Open Skillrack: ${skillrackUrl}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Time for your daily Skillrack challenge!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'pandarack-skillrack-reminder.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
