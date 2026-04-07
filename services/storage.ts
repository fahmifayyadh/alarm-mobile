import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alarm } from '@/types/alarm';

const ALARMS_STORAGE_KEY = '@alarms';

export class AlarmStorage {
  static async getAlarms(): Promise<Alarm[]> {
    try {
      const data = await AsyncStorage.getItem(ALARMS_STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
      return [];
    } catch (error) {
      console.error('Error getting alarms:', error);
      return [];
    }
  }

  static async saveAlarm(alarm: Alarm): Promise<void> {
    try {
      const alarms = await this.getAlarms();
      const index = alarms.findIndex(a => a.id === alarm.id);
      
      if (index >= 0) {
        alarms[index] = alarm;
      } else {
        alarms.push(alarm);
      }
      
      await AsyncStorage.setItem(ALARMS_STORAGE_KEY, JSON.stringify(alarms));
    } catch (error) {
      console.error('Error saving alarm:', error);
      throw error;
    }
  }

  static async deleteAlarm(alarmId: string): Promise<void> {
    try {
      const alarms = await this.getAlarms();
      const filtered = alarms.filter(a => a.id !== alarmId);
      await AsyncStorage.setItem(ALARMS_STORAGE_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error deleting alarm:', error);
      throw error;
    }
  }

  static async toggleAlarm(alarmId: string): Promise<Alarm | null> {
    try {
      const alarms = await this.getAlarms();
      const alarm = alarms.find(a => a.id === alarmId);
      
      if (alarm) {
        alarm.isActive = !alarm.isActive;
        alarm.updatedAt = Date.now();
        await AsyncStorage.setItem(ALARMS_STORAGE_KEY, JSON.stringify(alarms));
        return alarm;
      }
      
      return null;
    } catch (error) {
      console.error('Error toggling alarm:', error);
      return null;
    }
  }

  static async getAlarmById(alarmId: string): Promise<Alarm | null> {
    try {
      const alarms = await this.getAlarms();
      return alarms.find(a => a.id === alarmId) || null;
    } catch (error) {
      console.error('Error getting alarm:', error);
      return null;
    }
  }

  static async clearAllAlarms(): Promise<void> {
    try {
      await AsyncStorage.removeItem(ALARMS_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing alarms:', error);
      throw error;
    }
  }
}