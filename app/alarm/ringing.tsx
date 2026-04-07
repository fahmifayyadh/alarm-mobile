import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Animated,
  Vibration,
  Dimensions,
} from 'react-native';
import { Text, View } from '@/components/Themed';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { AudioService } from '@/services/audio';
import { ChallengeService } from '@/services/challenge';
import { MathChallenge } from '@/types/alarm';
import { AlarmStorage } from '@/services/storage';
import { NotificationService } from '@/services/notifications';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');

export default function AlarmRingingScreen() {
  const router = useRouter();
  const { alarmId } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  
  const [alarm, setAlarm] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Math challenge state
  const [mathChallenge, setMathChallenge] = useState<MathChallenge | null>(null);
  const [mathAnswer, setMathAnswer] = useState('');
  const [mathAttempts, setMathAttempts] = useState(0);
  
  // Shake challenge state
  const [shakeCount, setShakeCount] = useState(0);
  const shakeTarget = useRef(25);
  
  // Animation
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadAlarm();
    startPulseAnimation();
    
    // Update time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      clearInterval(timeInterval);
    };
  }, []);

  const loadAlarm = async () => {
    if (!alarmId) {
      router.replace('/');
      return;
    }

    const alarmData = await AlarmStorage.getAlarmById(alarmId as string);
    if (!alarmData) {
      router.replace('/');
      return;
    }

    setAlarm(alarmData);
    setLoading(false);

    // Play alarm sound
    await AudioService.playAlarmSound(alarmData);

    // Generate challenge based on verification type
    if (alarmData.verificationType === 'math') {
      const challenge = ChallengeService.generateMathChallenge(alarmData.verificationDifficulty);
      setMathChallenge(challenge);
    } else if (alarmData.verificationType === 'shake') {
      shakeTarget.current = ChallengeService.getShakeTarget(alarmData.verificationDifficulty);
      startShakeDetection();
    }

    // Vibrate if enabled
    if (alarmData.vibrate) {
      Vibration.vibrate([0, 500, 200, 500], true);
    }
  };

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const startShakeDetection = () => {
    // Shake detection would be implemented here using expo-sensors
    // For now, we'll use a button-based approach
  };

  const handleShake = () => {
    setShakeCount(prev => {
      const newCount = prev + 1;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      
      // Animate shake
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
      ]).start();

      if (newCount >= shakeTarget.current) {
        handleAlarmStop();
      }
      return newCount;
    });
  };

  const verifyMathAnswer = () => {
    if (!mathChallenge) return;

    const result = ChallengeService.verifyMathAnswer(
      mathChallenge,
      parseFloat(mathAnswer)
    );

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      handleAlarmStop();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setMathAttempts(prev => prev + 1);
      setMathAnswer('');
      
      // Generate new challenge after 3 failed attempts
      if (mathAttempts >= 2) {
        const newChallenge = ChallengeService.generateMathChallenge(alarm?.verificationDifficulty || 'medium');
        setMathChallenge(newChallenge);
        setMathAttempts(0);
      }
    }
  };

  const handleAlarmStop = async () => {
    // Stop sound and vibration
    await AudioService.stopAlarmSound();
    Vibration.cancel();

    // Reschedule if it's a repeating alarm
    if (alarm && alarm.repeatDays.length > 0) {
      await NotificationService.scheduleAlarm(alarm);
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace('/');
  };

  const handleSnooze = async () => {
    if (!alarm || !alarm.snoozeEnabled) return;

    // Stop current alarm
    await AudioService.stopAlarmSound();
    Vibration.cancel();

    // Schedule snooze
    const snoozeTime = new Date();
    snoozeTime.setMinutes(snoozeTime.getMinutes() + alarm.snoozeDuration);

    // Show confirmation and go back
    router.replace('/');
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Memuat...</Text>
      </View>
    );
  }

  const renderChallenge = () => {
    switch (alarm?.verificationType) {
      case 'math':
        return (
          <View style={styles.challengeContainer}>
            <Text style={styles.challengeTitle}>Selesaikan soal ini:</Text>
            <Text style={styles.mathProblem}>
              {mathChallenge?.num1} {mathChallenge?.operator} {mathChallenge?.num2} = ?
            </Text>
            <TextInput
              style={styles.mathInput}
              value={mathAnswer}
              onChangeText={setMathAnswer}
              keyboardType="numeric"
              placeholder="Jawaban"
              placeholderTextColor="#999"
              autoFocus
            />
            <TouchableOpacity
              style={styles.verifyButton}
              onPress={verifyMathAnswer}
            >
              <Text style={styles.verifyButtonText}>Verifikasi</Text>
            </TouchableOpacity>
            {mathAttempts > 0 && (
              <Text style={styles.attemptsText}>
                Percobaan salah: {mathAttempts}/3
              </Text>
            )}
          </View>
        );

      case 'shake':
        return (
          <Animated.View 
            style={[
              styles.challengeContainer,
              { transform: [{ translateX: shakeAnim }] }
            ]}
          >
            <Text style={styles.challengeTitle}>Goyangkan HP!</Text>
            <Text style={styles.shakeCount}>
              {shakeCount} / {shakeTarget.current}
            </Text>
            <TouchableOpacity
              style={styles.shakeButton}
              onPress={handleShake}
              activeOpacity={0.7}
            >
              <FontAwesome name="hand-pointer-o" size={48} color="#fff" />
              <Text style={styles.shakeButtonText}>Ketuk terus!</Text>
            </TouchableOpacity>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${(shakeCount / shakeTarget.current) * 100}%` }
                ]} 
              />
            </View>
          </Animated.View>
        );

      case 'none':
      default:
        return (
          <View style={styles.challengeContainer}>
            <Text style={styles.challengeTitle}>Alarm berbunyi!</Text>
            <Text style={styles.simpleText}>
              Tekan tombol di bawah untuk mematikan alarm
            </Text>
            <TouchableOpacity
              style={styles.stopButton}
              onPress={handleAlarmStop}
            >
              <FontAwesome name="stop" size={32} color="#fff" />
              <Text style={styles.stopButtonText}>Matikan Alarm</Text>
            </TouchableOpacity>
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View 
        style={[
          styles.alarmIcon,
          { transform: [{ scale: pulseAnim }] }
        ]}
      >
        <FontAwesome name="bell" size={80} color={Colors[colorScheme ?? 'light'].tint} />
      </Animated.View>

      <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
      <Text style={styles.labelText}>{alarm?.label}</Text>

      {renderChallenge()}

      {alarm?.snoozeEnabled && (
        <TouchableOpacity
          style={styles.snoozeButton}
          onPress={handleSnooze}
        >
          <FontAwesome name="clock-o" size={20} color="#666" />
          <Text style={styles.snoozeText}>
            Snooze {alarm.snoozeDuration} menit
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  alarmIcon: {
    marginBottom: 20,
  },
  timeText: {
    fontSize: 72,
    fontWeight: '200',
    marginBottom: 8,
  },
  labelText: {
    fontSize: 24,
    opacity: 0.7,
    marginBottom: 40,
  },
  challengeContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
  },
  challengeTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
  mathProblem: {
    fontSize: 48,
    fontWeight: '300',
    marginBottom: 20,
  },
  mathInput: {
    width: 200,
    height: 60,
    borderWidth: 2,
    borderColor: '#2f95dc',
    borderRadius: 12,
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 20,
  },
  verifyButton: {
    backgroundColor: '#2f95dc',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 30,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  attemptsText: {
    marginTop: 12,
    color: '#ff4444',
    fontSize: 14,
  },
  shakeCount: {
    fontSize: 48,
    fontWeight: '300',
    marginBottom: 20,
  },
  shakeButton: {
    backgroundColor: '#ff9500',
    width: 150,
    height: 150,
    borderRadius: 75,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  shakeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  progressBar: {
    width: width * 0.8,
    height: 8,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#ff9500',
    borderRadius: 4,
  },
  simpleText: {
    fontSize: 16,
    opacity: 0.6,
    textAlign: 'center',
    marginBottom: 20,
  },
  stopButton: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 40,
    paddingVertical: 20,
    borderRadius: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stopButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  snoozeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 40,
    padding: 12,
  },
  snoozeText: {
    fontSize: 16,
    color: '#666',
  },
});
