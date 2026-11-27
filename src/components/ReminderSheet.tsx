import React, { useState } from 'react';
import {
  Bell,
  BellRing,
  CalendarPlus,
  ExternalLink,
  Minus,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { NotificationStatus } from '../hooks/useNotifications';
import { ReminderSettings } from '../types/tracker';
import { DEFAULT_SKILLRACK_URL, downloadReminderIcs, sanitizeSkillrackUrl } from '../utils/storage';

interface ReminderSheetProps {
  isOpen: boolean;
  onClose: () => void;
  dailyGoal: number;
  onChangeGoal: (goal: number) => void;
  skillrackUrl: string;
  onChangeSkillrackUrl: (url: string) => void;
  reminder: ReminderSettings;
  onUpdateReminder: (patch: Partial<ReminderSettings>) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  notificationPermission: NotificationStatus;
  onRequestPermission: () => Promise<NotificationStatus>;
  onSendTestNotification: () => Promise<boolean>;
  onResetAll: () => void;
}

const WEEKDAYS = [
  { day: 1, short: 'M', name: 'Monday' },
  { day: 2, short: 'T', name: 'Tuesday' },
  { day: 3, short: 'W', name: 'Wednesday' },
  { day: 4, short: 'T', name: 'Thursday' },
  { day: 5, short: 'F', name: 'Friday' },
  { day: 6, short: 'S', name: 'Saturday' },
  { day: 0, short: 'S', name: 'Sunday' },
];

export const ReminderSheet: React.FC<ReminderSheetProps> = ({
  isOpen,
  onClose,
  dailyGoal,
  onChangeGoal,
  skillrackUrl,
  onChangeSkillrackUrl,
  reminder,
  onUpdateReminder,
  soundEnabled,
  onToggleSound,
  notificationPermission,
  onRequestPermission,
  onSendTestNotification,
  onResetAll,
}) => {
  const [urlDraft, setUrlDraft] = useState(skillrackUrl);
  const [pingFeedback, setPingFeedback] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const toggleDay = (day: number) => {
    const exists = reminder.days.includes(day);
    const next = exists
      ? reminder.days.filter((d) => d !== day)
      : [...reminder.days, day];
    if (next.length === 0) return;
    onUpdateReminder({ days: next });
  };

  const handleEnableToggle = async () => {
    const nextEnabled = !reminder.enabled;
    if (nextEnabled && notificationPermission === 'supported') {
      await onRequestPermission();
    }
    onUpdateReminder({ enabled: nextEnabled });
  };

  const handleTestPing = async () => {
    let perm = notificationPermission;
    if (perm === 'supported') {
      perm = await onRequestPermission();
    }
    if (perm !== 'granted') {
      setPingFeedback(
        perm === 'denied'
          ? 'Notifications are blocked in browser settings. Use Calendar Alert below for phone reminders.'
          : 'Notifications are unavailable in this browser. Use Calendar Alert below.'
      );
      return;
    }
    const ok = await onSendTestNotification();
    setPingFeedback(ok ? 'Test ping sent to your device!' : 'Could not dispatch notification here.');
    window.setTimeout(() => setPingFeedback(null), 4000);
  };

  const handleUrlBlur = () => {
    const cleaned = sanitizeSkillrackUrl(urlDraft);
    setUrlDraft(cleaned);
    onChangeSkillrackUrl(cleaned);
  };

  return (
    <div
      className="electron-no-drag fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Practice Goals and Reminders"
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-teal-100 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile bottom-sheet grabber */}
        <div className="sm:hidden pt-3 pb-1">
          <div className="w-10 h-1.5 bg-teal-200 dark:bg-slate-700 rounded-full mx-auto" />
        </div>

        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-teal-100/80 dark:border-slate-800">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              Goals & Reminders
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customize your Skillrack target and phone alerts
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-teal-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
          {/* Daily Problem Goal */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Daily Problem Goal
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Problems needed each day to keep your streak
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeGoal(Math.max(1, dailyGoal - 1))}
                disabled={dailyGoal <= 1}
                aria-label="Decrease daily goal"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-teal-200 dark:border-slate-700 bg-teal-50/50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-teal-100/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono-num w-8 text-center text-base font-bold text-slate-900 dark:text-slate-100">
                {dailyGoal}
              </span>
              <button
                type="button"
                onClick={() => onChangeGoal(Math.min(10, dailyGoal + 1))}
                disabled={dailyGoal >= 10}
                aria-label="Increase daily goal"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-teal-200 dark:border-slate-700 bg-teal-50/50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-teal-100/70 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="h-px bg-teal-100/70 dark:bg-slate-800" />

          {/* Skillrack Quick-Launch URL */}
          <div className="space-y-2">
            <label
              htmlFor="skillrack-url-input"
              className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              <span>Skillrack Launch Link</span>
              <button
                type="button"
                onClick={() => {
                  setUrlDraft(DEFAULT_SKILLRACK_URL);
                  onChangeSkillrackUrl(DEFAULT_SKILLRACK_URL);
                }}
                className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Reset default
              </button>
            </label>
            <div className="relative flex items-center">
              <input
                id="skillrack-url-input"
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                onBlur={handleUrlBlur}
                placeholder={DEFAULT_SKILLRACK_URL}
                className="w-full min-h-[44px] rounded-xl border border-teal-200 dark:border-slate-700 bg-teal-50/30 dark:bg-slate-800/70 px-3.5 pr-10 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <ExternalLink className="w-4 h-4 text-slate-400 absolute right-3.5 pointer-events-none" />
            </div>
          </div>

          <div className="h-px bg-teal-100/70 dark:bg-slate-800" />

          {/* Mobile & Desktop Notifications */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/40 flex items-center justify-center text-sky-600 dark:text-sky-300 shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Daily Practice Reminder
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {notificationPermission === 'granted'
                      ? 'Notifications enabled on this device'
                      : notificationPermission === 'denied'
                        ? 'Blocked in browser — allow in site settings'
                        : 'Tap toggle to allow phone or desktop alerts'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reminder.enabled}
                onClick={handleEnableToggle}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer ${
                  reminder.enabled
                    ? 'bg-emerald-500 dark:bg-emerald-400'
                    : 'bg-slate-200 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    reminder.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Time & Days */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label
                  htmlFor="reminder-time"
                  className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  Reminder Time
                </label>
                <input
                  id="reminder-time"
                  type="time"
                  value={reminder.time}
                  onChange={(e) => onUpdateReminder({ time: e.target.value })}
                  className="w-full min-h-[44px] font-mono-num rounded-xl border border-teal-200 dark:border-slate-700 bg-teal-50/30 dark:bg-slate-800/70 px-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div>
                <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Active Days
                </span>
                <div className="grid grid-cols-7 gap-1">
                  {WEEKDAYS.map((w) => {
                    const active = reminder.days.includes(w.day);
                    return (
                      <button
                        key={w.day}
                        type="button"
                        aria-label={w.name}
                        aria-pressed={active}
                        onClick={() => toggleDay(w.day)}
                        className={`min-h-[44px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                            : 'bg-teal-50/60 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-teal-100/70 dark:hover:bg-slate-700'
                        }`}
                      >
                        {w.short}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Ping & Mobile Calendar Export Actions */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleTestPing}
                className="inline-flex items-center gap-2 min-h-[44px] max-w-full px-3.5 py-2 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-xs font-semibold transition-colors cursor-pointer"
              >
                <BellRing className="w-4 h-4 shrink-0" />
                <span>Send Test Ping</span>
              </button>
              <button
                type="button"
                onClick={() => downloadReminderIcs(reminder.time, reminder.days, skillrackUrl)}
                className="inline-flex items-center gap-2 min-h-[44px] max-w-full px-3.5 py-2 rounded-xl border border-teal-200 dark:border-slate-700 bg-teal-50/60 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-teal-100/80 dark:hover:bg-slate-700 text-xs font-semibold text-left transition-colors cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>Calendar Alert (.ics)</span>
              </button>
            </div>
            {pingFeedback && (
              <p className="text-xs font-medium text-sky-700 dark:text-sky-300">{pingFeedback}</p>
            )}
          </div>

          <div className="h-px bg-teal-100/70 dark:bg-slate-800" />

          {/* Sound & Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl border border-teal-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
              <span>{soundEnabled ? 'Celebration chime on' : 'Celebration chime muted'}</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Streak Data</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
