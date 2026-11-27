import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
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

export default function App() {
  const [state, setState] = useState<TrackerState>(() => loadTrackerState());
  const [transientMood, setTransientMood] = useState<PandaMood | null>(null);
  const [quipState, setQuipState] = useState<{ text: string; index: number }>(() => pickQuip('idle'));
  const [confettiKey, setConfettiKey] = useState(0);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isElectron, setIsElectron] = useState(false);
  const [alwaysOnTop, setAlwaysOnTop] = useState(true);
  const moodTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    saveTrackerState(state);
  }, [state]);

  // Detect Electron frameless environment and sync transparent widget root class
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

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#0F172A' : '#F2FBF9');
    }
  }, [state.theme]);

  const todayKey = getLocalDateKey();
  const todayLog = state.dailyLogs[todayKey];
  const todaySolved = todayLog?.solvedCount ?? 0;
  const todayCompleted = Boolean(todayLog?.completed);

  const streaks = useMemo(
    () => computeStreaks(state.dailyLogs, state.bestStreak),
    [state.dailyLogs, state.bestStreak]
  );

  useEffect(() => {
    if (streaks.bestStreak > state.bestStreak) {
      setState((prev) => ({ ...prev, bestStreak: streaks.bestStreak }));
    }
  }, [streaks.bestStreak, state.bestStreak]);

  const activeMood: PandaMood = useMemo(() => {
    if (transientMood) return transientMood;
    const hour = new Date().getHours();
    if (todayCompleted && (state.theme === 'dark' || hour >= 21 || hour < 5)) {
      return 'sleepy';
    }
    return 'idle';
  }, [transientMood, todayCompleted, state.theme]);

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

  const handleTapPanda = () => {
    if (transientMood === 'celebrating') {
      setQuipState((prev) => pickQuip('celebrating', prev.index));
      return;
    }
    if (transientMood === 'excited') {
      setQuipState((prev) => pickQuip('excited', prev.index));
      return;
    }
    if (moodTimeoutRef.current) {
      window.clearTimeout(moodTimeoutRef.current);
    }
    setTransientMood('wiggling');
    setQuipState((prev) => pickQuip('wiggling', prev.index));
    moodTimeoutRef.current = window.setTimeout(() => {
      setTransientMood(null);
      moodTimeoutRef.current = null;
    }, 650);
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
        triggerTransientMood('celebrating', 3800);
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
        ? `${streaks.currentStreak}-day streak active. Ready for a quick Skillrack solve?`
        : 'Shades on! Ready to knock out today’s Skillrack goal?'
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
      widgetCorner: prev.widgetCorner,
    }));
    setTransientMood(null);
    setQuipState(pickQuip('idle'));
  };

  const corner = state.widgetCorner || 'bottom-right';
  const remainingToday = Math.max(0, state.dailyGoal - todaySolved);

  return (
    <div
      className={`widget-viewport flex bg-gradient-to-br from-[#EAFBF6] via-[#F2FBF9] to-[#E6F4FE] dark:from-[#0B1322] dark:via-[#0F172A] dark:to-[#111E33] text-slate-900 dark:text-slate-100 transition-colors duration-200 ${CORNER_CLASSES[corner]}`}
    >
      <ConfettiBurst triggerKey={confettiKey} />
      <OfflineIndicator />

      {/* Responsive Widget Card: ~350x450 on desktop / frameless Electron, adaptive on mobile/tablet */}
      <section
        aria-label="PandaRack Skillrack Widget"
        className="widget-shell rounded-3xl bg-white/95 dark:bg-[#172334]/95 border border-teal-200/80 dark:border-slate-800 shadow-lg shadow-teal-900/5 dark:shadow-black/30 p-3.5 md:p-4 gap-3"
      >
        {/* Slim Draggable Widget Header */}
        <div className="electron-drag flex items-center justify-between gap-1 select-none">
          <span className="font-display text-sm md:text-[15px] font-extrabold tracking-tight text-slate-900 dark:text-slate-100 pl-1 whitespace-nowrap">
            PandaRack
          </span>

          <div className="electron-no-drag flex items-center shrink-0">
            {isElectron ? (
              <button
                type="button"
                onClick={handleToggleAlwaysOnTop}
                title={alwaysOnTop ? 'Unpin from top' : 'Pin always on top'}
                aria-label={alwaysOnTop ? 'Unpin always on top' : 'Pin always on top'}
                className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl hover:bg-teal-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                  alwaysOnTop
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-300'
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
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Move className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  theme: prev.theme === 'dark' ? 'light' : 'dark',
                }))
              }
              aria-label={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={state.theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {state.theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setIsSheetOpen(true)}
              aria-label="Reminders and goal settings"
              title="Reminders & goal"
              className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl hover:bg-teal-50 dark:hover:bg-slate-800 transition-colors cursor-pointer ${
                state.reminder.enabled
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-slate-500 dark:text-slate-300'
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
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => window.electronAPI?.close()}
                  aria-label="Close widget"
                  title="Close"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <PWAInstallButton iconOnly />
            )}
          </div>
        </div>

        {/* Mascot & Crisp Quip — expands proportionally to fill desktop 350x450 height */}
        <div className="electron-drag flex-1 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#DCF9EF] via-[#E8FAF6] to-[#DCF1FE] dark:from-slate-800/80 dark:to-sky-950/50 border border-teal-100/80 dark:border-slate-700/60 px-3 py-2.5 md:py-4 text-center">
          {!isElectron && (
            <div className="md:hidden">
              <CoolPandaSVG mood={activeMood} onTap={handleTapPanda} size="sm" />
            </div>
          )}
          <div className={isElectron ? 'block' : 'hidden md:block'}>
            <CoolPandaSVG mood={activeMood} onTap={handleTapPanda} size="md" />
          </div>
          <p className="mt-1.5 font-display text-xs md:text-[13px] font-bold text-slate-800 dark:text-slate-100 leading-snug px-1">
            “{quipState.text}”
          </p>
        </div>

        {/* Streak & Daily Progress Row */}
        <div className="electron-no-drag flex items-center justify-between gap-2.5 px-0.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <GoalProgressRing solved={todaySolved} goal={state.dailyGoal} size={54} />
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-sm md:text-[15px] font-bold text-slate-900 dark:text-slate-100">
                <Flame className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                <span className="font-mono-num">
                  {streaks.currentStreak}d streak
                </span>
              </div>
              <p className="text-[11px] md:text-xs text-slate-500 dark:text-slate-400 truncate">
                {todayCompleted ? 'Goal done' : `${remainingToday} left`}
                <span aria-hidden="true"> · </span>
                <span className="font-mono-num">Best {streaks.bestStreak}d</span>
              </p>
            </div>
          </div>

          {todaySolved > 0 && (
            <button
              type="button"
              onClick={handleDecrementSolved}
              aria-label="Subtract one solved problem"
              title="Undo 1"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-teal-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Quick Actions */}
        <div className="electron-no-drag grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleOpenSkillrack}
            className="min-h-[44px] px-2.5 py-2 rounded-xl border border-sky-200 dark:border-slate-700 bg-sky-50/90 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-sky-700 dark:text-sky-300 text-xs md:text-[13px] font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <span>Skillrack</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </button>
          <button
            type="button"
            onClick={handleIncrementSolved}
            className="min-h-[44px] px-2.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-400 dark:hover:bg-emerald-300 text-white dark:text-slate-950 text-xs md:text-[13px] font-bold flex items-center justify-center gap-1 whitespace-nowrap shrink-0 active:scale-[0.98] transition-all cursor-pointer"
          >
            {todayCompleted ? (
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Plus className="w-3.5 h-3.5 shrink-0" />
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
