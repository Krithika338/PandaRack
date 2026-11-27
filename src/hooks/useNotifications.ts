import { useCallback, useEffect, useState } from 'react';
import { ReminderSettings } from '../types/tracker';
import { getLocalDateKey } from '../utils/storage';

export type NotificationStatus = 'supported' | 'granted' | 'denied' | 'unsupported';

interface UseNotificationsOptions {
  reminder: ReminderSettings;
  todayCompleted: boolean;
  currentStreak: number;
  onMarkNotified: (dateKey: string) => void;
}

export function useNotifications({
  reminder,
  todayCompleted,
  currentStreak,
  onMarkNotified,
}: UseNotificationsOptions) {
  const getPermissionState = (): NotificationStatus => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'denied';
    return 'supported';
  };

  const [permission, setPermission] = useState<NotificationStatus>(getPermissionState);

  const syncPermission = useCallback(() => {
    setPermission(getPermissionState());
  }, []);

  const requestPermission = useCallback(async (): Promise<NotificationStatus> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      const mapped: NotificationStatus =
        result === 'granted' ? 'granted' : result === 'denied' ? 'denied' : 'supported';
      setPermission(mapped);
      return mapped;
    } catch {
      const current = getPermissionState();
      setPermission(current);
      return current;
    }
  }, []);

  const sendNotification = useCallback(
    async (title: string, body: string): Promise<boolean> => {
      if (typeof window === 'undefined' || !('Notification' in window)) return false;
      if (Notification.permission !== 'granted') return false;

      const options: NotificationOptions = {
        body,
        icon: './pwa-192x192.png',
        badge: './pwa-192x192.png',
        tag: 'pandarack-daily-reminder',
      };

      try {
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.getRegistration();
          if (registration && 'showNotification' in registration) {
            await registration.showNotification(title, options);
            return true;
          }
        }
        new Notification(title, options);
        return true;
      } catch {
        try {
          new Notification(title, options);
          return true;
        } catch {
          return false;
        }
      }
    },
    []
  );

  useEffect(() => {
    syncPermission();
    window.addEventListener('focus', syncPermission);
    return () => window.removeEventListener('focus', syncPermission);
  }, [syncPermission]);

  // Background check every 30s while app/PWA is active
  useEffect(() => {
    if (!reminder.enabled || permission !== 'granted') return;

    const checkSchedule = () => {
      const now = new Date();
      const todayKey = getLocalDateKey(now);
      if (todayCompleted || reminder.lastNotifiedDate === todayKey) return;
      if (!reminder.days.includes(now.getDay())) return;

      const [targetH, targetM] = reminder.time.split(':').map((n) => parseInt(n, 10) || 0);
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const targetMinutes = targetH * 60 + targetM;

      if (nowMinutes >= targetMinutes && nowMinutes <= targetMinutes + 180) {
        const streakMsg =
          currentStreak > 0
            ? `Protect your ${currentStreak}-day Skillrack streak. Knock out today's set!`
            : 'Shades on! Time for a crisp Skillrack coding session.';
        sendNotification('PandaRack Reminder', streakMsg).then((sent) => {
          if (sent) onMarkNotified(todayKey);
        });
      }
    };

    checkSchedule();
    const timer = window.setInterval(checkSchedule, 30000);
    return () => window.clearInterval(timer);
  }, [
    reminder.enabled,
    reminder.time,
    reminder.days,
    reminder.lastNotifiedDate,
    permission,
    todayCompleted,
    currentStreak,
    sendNotification,
    onMarkNotified,
  ]);

  return {
    permission,
    requestPermission,
    sendNotification,
  };
}
