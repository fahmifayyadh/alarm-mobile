import * as Notifications from 'expo-notifications';
import { Alarm } from '@/types/alarm';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export class NotificationService {
  static async requestPermissions(): Promise<boolean> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  }

  static async scheduleAlarm(alarm: Alarm): Promise<string | null> {
    try {
      // Cancel existing notification for this alarm
      await this.cancelAlarm(alarm.id);

      if (!alarm.isActive) return null;

      const [hours, minutes] = alarm.time.split(':').map(Number);
      const now = new Date();
      let triggerDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        hours,
        minutes,
        0
      );

      // If time has passed today, schedule for tomorrow
      if (triggerDate <= now) {
        triggerDate.setDate(triggerDate.getDate() + 1);
      }

      // If repeat days are set, find the next occurrence
      if (alarm.repeatDays.length > 0) {
        const currentDay = triggerDate.getDay();
        const daysUntilNext = this.getDaysUntilNextAlarm(currentDay, alarm.repeatDays);
        triggerDate.setDate(triggerDate.getDate() + daysUntilNext);
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: alarm.label || 'Alarm',
          body: 'Waktunya bangun! Selesaikan tantangan untuk mematikan alarm.',
          sound: alarm.sound === 'default' ? 'default' : undefined,
          vibrate: alarm.vibrate ? [0, 500, 200, 500] : undefined,
          data: {
            alarmId: alarm.id,
            verificationType: alarm.verificationType,
            verificationDifficulty: alarm.verificationDifficulty,
          },
          categoryIdentifier: 'alarm',
          priority: 'max',
          sticky: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling alarm:', error);
      return null;
    }
  }

  static async cancelAlarm(alarmId: string): Promise<void> {
    try {
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      for (const notification of scheduled) {
        if (notification.content.data?.alarmId === alarmId) {
          await Notifications.cancelScheduledNotificationAsync(notification.identifier);
        }
      }
    } catch (error) {
      console.error('Error canceling alarm:', error);
    }
  }

  static async cancelAllAlarms(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling all alarms:', error);
    }
  }

  static async rescheduleAllAlarms(alarms: Alarm[]): Promise<void> {
    try {
      await this.cancelAllAlarms();
      for (const alarm of alarms) {
        if (alarm.isActive) {
          await this.scheduleAlarm(alarm);
        }
      }
    } catch (error) {
      console.error('Error rescheduling alarms:', error);
    }
  }

  private static getDaysUntilNextAlarm(currentDay: number, repeatDays: number[]): number {
    if (repeatDays.length === 0) return 0;
    if (repeatDays.includes(currentDay)) return 0;

    // Sort days to find the next one
    const sortedDays = [...repeatDays].sort((a, b) => a - b);
    
    // Find the next day
    for (const day of sortedDays) {
      if (day > currentDay) {
        return day - currentDay;
      }
    }

    // If no day found after current, wrap around to next week
    return (7 - currentDay) + sortedDays[0];
  }

  static addNotificationReceivedListener(
    callback: (notification: Notifications.Notification) => void
  ): Notifications.EventSubscription {
    return Notifications.addNotificationReceivedListener(callback);
  }

  static addNotificationResponseReceivedListener(
    callback: (response: Notifications.NotificationResponse) => void
  ): Notifications.EventSubscription {
    return Notifications.addNotificationResponseReceivedListener(callback);
  }

  static removeSubscription(subscription: Notifications.EventSubscription): void {
    subscription.remove();
  }
}
