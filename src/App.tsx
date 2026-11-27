import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Clock,
  ExternalLink,
  Flame,
  Minus,
  Moon,
  Move,
  Pin,
  PinOff,
  Plus,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { ConfettiBurst } from './components/ConfettiBurst';
import { CoolPandaSVG } from './components/CoolPandaSVG';
import { GoalProgressRing } from './components/GoalProgressRing';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReminderSheet } from './components/ReminderSheet';
import { pickQuip } from './data/quotes';
import { useNotifications } from './hooks/useNotifications';
import { PandaMood, ReminderSettings, TrackerState, WidgetCorner } from './types/tracker';
import {
  computeStreaks,
  getDefaultState,
  getLocalDateKey,
  getTimeLeftToday,
  hasMissedStreak,
  isIstDarkTime,
  loadTrackerState,
  playCelebrationChime,
  saveTrackerState,
} from './utils/storage';

const CORNER_ORDER: WidgetCorner[] = ['bottom-right', 'bottom-left', 'top-left', 'top-right'];

const CORNER_CLASSES: Record<WidgetCorner, string> = {
  'bottom-right': 'items-end justify-end',
  'bottom-left': 'items-end justify-start',
  'top-right': 'items-start justify-end',
  'top-left': 'items-start justify-start',
};

const CORNER_LABELS: Record<WidgetCorner, string> = {
  'bottom-right': 'Bottom right corner',
  'bottom-left': 'Bottom left corner',
  'top-right': 'Top right corner',
  'top-left': 'Top left corner',
};

const ROAM_POSITIONS = [-14, 0, 14, 0];

export default function App() {
  const [state, setState] = useState<TrackerState>(() => {
    const loaded = loadTrackerState();
    const shouldAuto = loaded.autoTheme !== false;
    return {
      ...loaded,
      autoTheme: shouldAuto,
      theme: shouldAuto ? (isIstDarkTime() ? 'dark' : 'light') : loaded.theme,
    };
  });

  const [transientMood, setTransientMood] = useState<PandaMood | null>(null);
  const [quipState, setQuipState] = useState<{ text: string; index: number }>(() => pickQuip('idle'));
  const [confettiKey, setConfettiKey] = useState(0);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isElectron, setIsElectron] = useState(false);
  const [alwaysOnTop, setAlwaysOnTop] = useState(true);
  const [roamIndex, setRoamIndex] = useState(1);
  const [now, setNow] = useState(() => new Date());

  const moodTimeoutRef = useRef<number | null>(null);
  const lastHourlyActionRef = useRef<string>('');
  const lastIstNightRef = useRef<boolean>(isIstDarkTime());

  useEffect(() => {
    saveTrackerState(state);
  }, [state]);

  // Detect Electron frameless environment
  useEffect(() => {
    const api = window.electronAPI;
    const detected = Boolean(
      api?.isElectron || navigator.userAgent.toLowerCase().includes('electron')
    );
    setIsElectron(detected);
    document.documentElement.classList.toggle('electron-widget', detected);

    if (api?.getAlwaysOnTop) {
      api.getAlwaysOnTop().then(setAlwaysOnTop).catch(() => {});
    }

    return () => {
      document.documentElement.classList.remove('electron-widget');
    };
  }, []);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#1E2F40' : '#EBFBF5');
    }
  }, [state.theme]);

  const todayKey = getLocalDateKey(now);
  const todayLog = state.dailyLogs[todayKey];
  const todaySolved = todayLog?.solvedCount ?? 0;
  const todayCompleted = Boolean(todayLog?.completed);

  const streaks = useMemo(
    () => computeStreaks(state.dailyLogs, state.bestStreak, now),
    [state.dailyLogs, state.bestStreak, now]
  );

  const missedStreak = useMemo(
    () => hasMissedStreak(state.dailyLogs, streaks.currentStreak, state.bestStreak, now),
    [state.dailyLogs, streaks.currentStreak, state.bestStreak, now]
  );

  const timeLeft = useMemo(() => getTimeLeftToday(now), [now]);

  useEffect(() => {
    if (streaks.bestStreak > state.bestStreak) {
      setState((prev) => ({ ...prev, bestStreak: streaks.bestStreak }));
    }
  }, [streaks.bestStreak, state.bestStreak]);

  const triggerTransientMood = useCallback((mood: PandaMood, durationMs: number) => {
    if (moodTimeoutRef.current) {
      window.clearTimeout(moodTimeoutRef.current);
    }
    setTransientMood(mood);
    setQuipState(pickQuip(mood));
    moodTimeoutRef.current = window.setTimeout(() => {
      setTransientMood(null);
      moodTimeoutRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (moodTimeoutRef.current) {
        window.clearTimeout(moodTimeoutRef.current);
      }
    };
  }, []);

  // Clock tick: updates countdown timer, triggers 6pm IST auto-dark / 6am IST auto-light, and runs 1 action per hour
  useEffect(() => {
    const runTick = () => {
      const current = new Date();
      setNow(current);

      // 1. Auto theme switch at 6:00 PM IST (and back to light at 6:00 AM IST)
      const istNight = isIstDarkTime(current);
      if (istNight !== lastIstNightRef.current) {
        lastIstNightRef.current = istNight;
        setState((prev) => ({
          ...prev,
          autoTheme: true,
          theme: istNight ? 'dark' : 'light',
        }));
      }

      // 2. Hourly panda action (moves/interacts or sits to relax once per hour)
      const hourStamp = `${getLocalDateKey(current)}-${current.getHours()}`;
      if (lastHourlyActionRef.current !== hourStamp) {
        const isInitialMount = lastHourlyActionRef.current === '';
        lastHourlyActionRef.current = hourStamp;
        if (!isInitialMount) {
          setRoamIndex((i) => (i + 1) % ROAM_POSITIONS.length);
          const actionRoll = current.getHours() % 2 === 0 ? 'sitting' : 'wiggling';
          triggerTransientMood(actionRoll, actionRoll === 'sitting' ? 14000 : 1200);
        }
      }
    };

    runTick();
    const intervalMs = timeLeft.hours < 1 ? 1000 : 15000;
    const timer = window.setInterval(runTick, intervalMs);
    return () => window.clearInterval(timer);
  }, [timeLeft.hours, triggerTransientMood]);

  // Ambient expression based on completion, anxious pending state, or missed streak
  const ambientMood: PandaMood = useMemo(() => {
    if (todayCompleted) {
      return state.theme === 'dark' && now.getHours() >= 22 ? 'sleepy' : 'happy';
    }
    if (missedStreak) {
      return 'sad';
    }
    return 'anxious';
  }, [todayCompleted, missedStreak, state.theme, now]);

  const activeMood = transientMood ?? ambientMood;

  // Keep ambient quip fresh when mood switches naturally
  const prevAmbientRef = useRef<PandaMood>(ambientMood);
  useEffect(() => {
    if (prevAmbientRef.current !== ambientMood && !transientMood) {
      prevAmbientRef.current = ambientMood;
      setQuipState(pickQuip(ambientMood));
    }
  }, [ambientMood, transientMood]);

  const handleMarkNotified = useCallback((dateKey: string) => {
    setState((prev) => ({
      ...prev,
      reminder: {
        ...prev.reminder,
        lastNotifiedDate: dateKey,
      },
    }));
  }, []);

  const {
    permission: notificationPermission,
    requestPermission,
    sendNotification,
  } = useNotifications({
    reminder: state.reminder,
    todayCompleted,
    currentStreak: streaks.currentStreak,
    onMarkNotified: handleMarkNotified,
  });

  // Interactive tap: panda moves left/center/right and alternates between wiggle & sitting/relaxing!
  const handleTapPanda = () => {
    setRoamIndex((i) => (i + 1) % ROAM_POSITIONS.length);

    if (transientMood === 'celebrating') {
      setQuipState((prev) => pickQuip('celebrating', prev.index));
      return;
    }
    if (transientMood === 'excited') {
      setQuipState((prev) => pickQuip('excited', prev.index));
      return;
    }
    if (transientMood === 'sitting') {
      triggerTransientMood('wiggling', 750);
      return;
    }
    // Every 3rd tap lets him sit & relax; other taps make him wiggle & react
    if (roamIndex % 3 === 1) {
      triggerTransientMood('sitting', 8000);
    } else {
      triggerTransientMood('wiggling', 750);
    }
  };

  const handleIncrementSolved = () => {
    const isFirstSolvedToday = todaySolved === 0;
    const nextSolved = todaySolved + 1;
    const justCompleted = !todayCompleted && nextSolved >= state.dailyGoal;
    const nowCompleted = nextSolved >= state.dailyGoal;

    setState((prev) => ({
      ...prev,
      dailyLogs: {
        ...prev.dailyLogs,
        [todayKey]: {
          solvedCount: nextSolved,
          goalAtTime: prev.dailyGoal,
          completed: nowCompleted,
          lastUpdated: new Date().toISOString(),
        },
      },
    }));

    if (justCompleted || nowCompleted) {
      setConfettiKey((k) => k + 1);
      if (state.soundEnabled) {
        playCelebrationChime();
      }
      if (isFirstSolvedToday) {
        if (moodTimeoutRef.current) {
          window.clearTimeout(moodTimeoutRef.current);
        }
        setTransientMood('excited');
        setQuipState(pickQuip('excited'));
        moodTimeoutRef.current = window.setTimeout(() => {
          triggerTransientMood('celebrating', 3200);
        }, 1200);
      } else {
        triggerTransientMood('celebrating', 3600);
      }
    } else if (isFirstSolvedToday) {
      triggerTransientMood('excited', 2800);
    } else {
      triggerTransientMood('wiggling', 750);
      setQuipState(pickQuip('focusing'));
    }
  };

  const handleDecrementSolved = () => {
    if (todaySolved <= 0) return;
    const nextSolved = todaySolved - 1;
    setState((prev) => ({
      ...prev,
      dailyLogs: {
        ...prev.dailyLogs,
        [todayKey]: {
          solvedCount: nextSolved,
          goalAtTime: prev.dailyGoal,
          completed: nextSolved >= prev.dailyGoal,
          lastUpdated: new Date().toISOString(),
        },
      },
    }));
  };

  const handleOpenSkillrack = () => {
    triggerTransientMood('focusing', 6000);
    window.open(state.skillrackUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCycleCorner = () => {
    setState((prev) => {
      const idx = CORNER_ORDER.indexOf(prev.widgetCorner || 'bottom-right');
      const next = CORNER_ORDER[(idx + 1) % CORNER_ORDER.length];
      return { ...prev, widgetCorner: next };
    });
  };

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      autoTheme: false,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleToggleAlwaysOnTop = async () => {
    if (!window.electronAPI?.toggleAlwaysOnTop) return;
    const next = await window.electronAPI.toggleAlwaysOnTop();
    setAlwaysOnTop(next);
  };

  const handleQuickTestPing = async () => {
    let perm = notificationPermission;
    if (perm === 'supported') {
      perm = await requestPermission();
    }
    if (perm !== 'granted') {
      return false;
    }
    return sendNotification(
      'PandaRack Check-In',
      streaks.currentStreak > 0
        ? `${streaks.currentStreak}-day streak active. ${timeLeft.label} left today!`
        : `Time for a quick Skillrack solve! ${timeLeft.label} left today.`
    );
  };

  const handleChangeGoal = (goal: number) => {
    setState((prev) => {
      const existing = prev.dailyLogs[todayKey];
      const nextLogs = existing
        ? {
            ...prev.dailyLogs,
            [todayKey]: {
              ...existing,
              goalAtTime: goal,
              completed: existing.solvedCount >= goal,
            },
          }
        : prev.dailyLogs;
      return {
        ...prev,
        dailyGoal: goal,
        dailyLogs: nextLogs,
      };
    });
  };

  const handleUpdateReminder = (patch: Partial<ReminderSettings>) => {
    setState((prev) => ({
      ...prev,
      reminder: {
        ...prev.reminder,
        ...patch,
      },
    }));
  };

  const handleResetAll = () => {
    const fresh = getDefaultState();
    setState((prev) => ({
      ...fresh,
      theme: prev.theme,
      autoTheme: prev.autoTheme,
      widgetCorner: prev.widgetCorner,
    }));
    setTransientMood(null);
    setQuipState(pickQuip('idle'));
  };

  const corner = state.widgetCorner || 'bottom-right';

  return (
    <div
      className={`widget-viewport bg-pastel-radial flex text-slate-900 dark:text-slate-100 transition-colors duration-300 ${CORNER_CLASSES[corner]}`}
    >
      <ConfettiBurst triggerKey={confettiKey} />
      <OfflineIndicator />

      {/* Compact 270x320 Desktop / Adaptive Mobile Widget */}
      <section
        aria-label="PandaRack Skillrack Widget"
        className="widget-shell bg-pastel-radial rounded-[20px] border border-lime-500/45 dark:border-lime-300/30 shadow-lg shadow-lime-950/10 dark:shadow-black/35 p-2.5 gap-1.5"
      >
        {/* Slim Draggable Header */}
        <div className="electron-drag flex items-center justify-between gap-1 h-7 select-none">
          <span className="font-display text-xs font-extrabold tracking-tight text-slate-900 dark:text-white pl-1 whitespace-nowrap">
            PandaRack
          </span>

          <div className="electron-no-drag flex items-center shrink-0">
            {isElectron ? (
              <button
                type="button"
                onClick={handleToggleAlwaysOnTop}
                title={alwaysOnTop ? 'Unpin from top' : 'Pin always on top'}
                aria-label={alwaysOnTop ? 'Unpin always on top' : 'Pin always on top'}
                className={`min-h-[32px] min-w-[28px] md:min-h-[28px] md:min-w-[28px] flex items-center justify-center rounded-lg hover:bg-white/50 dark:hover:bg-white/10 transition-colors cursor-pointer ${
                  alwaysOnTop
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-slate-600 dark:text-slate-200'
                }`}
              >
                {alwaysOnTop ? <Pin className="w-3.5 h-3.5" /> : <PinOff className="w-3.5 h-3.5" />}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCycleCorner}
                title={`Move widget (${CORNER_LABELS[corner]})`}
                aria-label={`Move widget corner, currently ${CORNER_LABELS[corner]}`}
                className="min-h-[32px] min-w-[28px] md:min-h-[28px] md:min-w-[28px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Move className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title="Toggle theme (auto dark at 6 PM IST)"
              className="min-h-[32px] min-w-[28px] md:min-h-[28px] md:min-w-[28px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {state.theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setIsSheetOpen(true)}
              aria-label="Reminders and goal settings"
              title="Reminders & goal"
              className={`min-h-[32px] min-w-[28px] md:min-h-[28px] md:min-w-[28px] flex items-center justify-center rounded-lg hover:bg-white/50 dark:hover:bg-white/10 transition-colors cursor-pointer ${
                state.reminder.enabled
                  ? 'text-sky-700 dark:text-sky-300'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
            </button>
            {isElectron ? (
              <>
                <button
                  type="button"
                  onClick={() => window.electronAPI?.minimize()}
                  aria-label="Minimize widget"
                  title="Minimize"
                  className="min-h-[28px] min-w-[26px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => window.electronAPI?.close()}
                  aria-label="Close widget"
                  title="Close"
                  className="min-h-[28px] min-w-[26px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-rose-500/20 hover:text-rose-700 dark:hover:text-rose-300 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <PWAInstallButton iconOnly />
            )}
          </div>
        </div>

        {/* Compact Interactive Panda Stage */}
        <div className="electron-drag stage-pastel-radial flex flex-col items-center justify-center rounded-2xl border border-lime-400/35 dark:border-lime-300/20 px-2 py-1 text-center overflow-hidden">
          <CoolPandaSVG
            mood={activeMood}
            onTap={handleTapPanda}
            size="xs"
            roamOffset={ROAM_POSITIONS[roamIndex]}
          />
          <p className="mt-0.5 font-display text-[10.5px] font-bold text-slate-800 dark:text-slate-100 leading-tight px-1 line-clamp-1">
            “{quipState.text}”
          </p>
        </div>

        {/* Prominent Streak, Progress Ring & Countdown Timer */}
        <div className="electron-no-drag flex-1 flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl bg-white/65 dark:bg-white/12 border border-lime-500/30 dark:border-lime-300/20">
          <div className="flex items-center gap-2.5 min-w-0">
            <GoalProgressRing solved={todaySolved} goal={state.dailyGoal} size={52} />
            <div className="min-w-0">
              <div className="flex items-baseline gap-1 leading-none whitespace-nowrap">
                <Flame className="w-5 h-5 text-emerald-600 dark:text-lime-300 shrink-0 self-center" />
                <span className="font-mono-num text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {streaks.currentStreak}
                </span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  d
                </span>
                <span className="ml-1 text-[10.5px] font-medium text-slate-500 dark:text-slate-300">
                  · Best {streaks.bestStreak}d
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                <Clock className="w-3 h-3 text-sky-700 dark:text-sky-300 shrink-0" />
                <span className="font-mono-num">
                  {todayCompleted ? `Done · ${timeLeft.label}` : `${timeLeft.label} left`}
                </span>
              </div>
            </div>
          </div>

          {todaySolved > 0 && (
            <button
              type="button"
              onClick={handleDecrementSolved}
              aria-label="Subtract one solved problem"
              title="Undo 1"
              className="min-h-[36px] min-w-[30px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-200 hover:bg-white/75 dark:hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            >
              <Minus className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Actions */}
        <div className="electron-no-drag grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleOpenSkillrack}
            className="min-h-[40px] md:min-h-[36px] px-2 py-1.5 rounded-xl border border-sky-300/70 dark:border-sky-300/30 bg-white/75 dark:bg-white/15 hover:bg-white dark:hover:bg-white/25 text-sky-800 dark:text-sky-100 text-xs font-semibold flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <span>Skillrack</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </button>
          <button
            type="button"
            onClick={handleIncrementSolved}
            className="min-h-[40px] md:min-h-[36px] px-2 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-400 dark:hover:bg-emerald-300 text-white dark:text-slate-950 text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap shrink-0 active:scale-[0.98] transition-all cursor-pointer"
          >
            {todayCompleted ? (
              <Sparkles className="w-3 h-3 shrink-0" />
            ) : (
              <Plus className="w-3 h-3 shrink-0" />
            )}
            <span>{todayCompleted ? 'Extra (+1)' : '+1 Solved'}</span>
          </button>
        </div>
      </section>

      <ReminderSheet
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        dailyGoal={state.dailyGoal}
        onChangeGoal={handleChangeGoal}
        skillrackUrl={state.skillrackUrl}
        onChangeSkillrackUrl={(url) => setState((prev) => ({ ...prev, skillrackUrl: url }))}
        reminder={state.reminder}
        onUpdateReminder={handleUpdateReminder}
        soundEnabled={state.soundEnabled}
        onToggleSound={() => setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
        notificationPermission={notificationPermission}
        onRequestPermission={requestPermission}
        onSendTestNotification={handleQuickTestPing}
        onResetAll={handleResetAll}
      />
    </div>
  );
}
