import { Audio, AVPlaybackStatus } from 'expo-av';
import { Alarm } from '@/types/alarm';

export class AudioService {
  private static sound: Audio.Sound | null = null;
  private static isPlaying = false;

  static async initialize(): Promise<void> {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.error('Error initializing audio:', error);
    }
  }

  static async playAlarmSound(alarm: Alarm): Promise<void> {
    try {
      if (this.isPlaying) {
        return;
      }

      await this.initialize();

      // Load and play alarm sound
      const soundUrl = this.getAlarmSoundUrl(alarm.sound);
      
      const { sound } = await Audio.Sound.createAsync(
        soundUrl,
        {
          shouldPlay: true,
          isLooping: true,
          volume: 1.0,
        },
        this.onPlaybackStatusUpdate
      );

      this.sound = sound;
      this.isPlaying = true;
    } catch (error) {
      console.error('Error playing alarm sound:', error);
    }
  }

  static async stopAlarmSound(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.stopAsync();
        await this.sound.unloadAsync();
        this.sound = null;
      }
      this.isPlaying = false;
    } catch (error) {
      console.error('Error stopping alarm sound:', error);
    }
  }

  static isAlarmPlaying(): boolean {
    return this.isPlaying;
  }

  private static getAlarmSoundUrl(soundName: string): any {
    // Return different alarm sounds based on preference
    // For now, we'll use the default system alarm sound
    // In production, you would bundle custom alarm sounds
    switch (soundName) {
      case 'loud':
        // Return loud alarm sound
        return require('@/assets/sounds/alarm-loud.mp3');
      case 'gentle':
        // Return gentle alarm sound
        return require('@/assets/sounds/alarm-gentle.mp3');
      case 'emergency':
        // Return emergency alarm sound
        return require('@/assets/sounds/alarm-emergency.mp3');
      case 'default':
      default:
        // Return default alarm sound
        // Using a placeholder - in production, add actual sound files
        return { uri: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3' };
    }
  }

  private static onPlaybackStatusUpdate(status: AVPlaybackStatus) {
    if (!status.isLoaded) {
      if (status.error) {
        console.error(`Playback error: ${status.error}`);
      }
    }
  }
}
