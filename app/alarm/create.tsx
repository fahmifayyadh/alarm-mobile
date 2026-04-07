import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { Text, View } from '@/components/Themed';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { Alarm, DEFAULT_ALARM, DAYS_OF_WEEK, VERIFICATION_OPTIONS, SOUND_OPTIONS } from '@/types/alarm';
import { AlarmStorage } from '@/services/storage';
import { NotificationService } from '@/services/notifications';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function AlarmFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const isEditing = id !== undefined;

  const [time, setTime] = useState(DEFAULT_ALARM.time);
  const [label, setLabel] = useState(DEFAULT_ALARM.label);
  const [repeatDays, setRepeatDays] = useState<number[]>(DEFAULT_ALARM.repeatDays);
  const [verificationType, setVerificationType] = useState(DEFAULT_ALARM.verificationType);
  const [verificationDifficulty, setVerificationDifficulty] = useState(DEFAULT_ALARM.verificationDifficulty);
  const [sound, setSound] = useState(DEFAULT_ALARM.sound);
  const [vibrate, setVibrate] = useState(DEFAULT_ALARM.vibrate);
  const [snoozeEnabled, setSnoozeEnabled] = useState(DEFAULT_ALARM.snoozeEnabled);
  const [snoozeDuration, setSnoozeDuration] = useState(DEFAULT_ALARM.snoozeDuration);

  useEffect(() => {
    if (isEditing) {
      loadAlarm();
    }
  }, [id]);

  const loadAlarm = async () => {
    const alarm = await AlarmStorage.getAlarmById(id as string);
    if (alarm) {
      setTime(alarm.time);
      setLabel(alarm.label);
      setRepeatDays(alarm.repeatDays);
      setVerificationType(alarm.verificationType);
      setVerificationDifficulty(alarm.verificationDifficulty);
      setSound(alarm.sound);
      setVibrate(alarm.vibrate);
      setSnoozeEnabled(alarm.snoozeEnabled);
      setSnoozeDuration(alarm.snoozeDuration);
    }
  };

  const toggleDay = (day: number) => {
    if (repeatDays.includes(day)) {
      setRepeatDays(repeatDays.filter(d => d !== day));
    } else {
      setRepeatDays([...repeatDays, day].sort());
    }
  };

  const selectAllDays = () => {
    setRepeatDays([0, 1, 2, 3, 4, 5, 6]);
  };

  const clearAllDays = () => {
    setRepeatDays([]);
  };

  const saveAlarm = async () => {
    try {
      const alarm: Alarm = {
        id: isEditing ? (id as string) : Date.now().toString(),
        time,
        label: label || 'Alarm',
        isActive: true,
        repeatDays,
        verificationType,
        verificationDifficulty,
        sound,
        vibrate,
        snoozeEnabled,
        snoozeDuration,
        createdAt: isEditing ? (await AlarmStorage.getAlarmById(id as string))?.createdAt || Date.now() : Date.now(),
        updatedAt: Date.now(),
      };

      await AlarmStorage.saveAlarm(alarm);
      await NotificationService.scheduleAlarm(alarm);

      Alert.alert(
        'Sukses',
        isEditing ? 'Alarm berhasil diperbarui' : 'Alarm berhasil dibuat',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan alarm');
    }
  };

  const renderTimePicker = () => {
    const [hours, minutes] = time.split(':').map(Number);
    
    const incrementHour = () => {
      const newHour = (hours + 1) % 24;
      setTime(`${newHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`);
    };
    
    const decrementHour = () => {
      const newHour = (hours - 1 + 24) % 24;
      setTime(`${newHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`);
    };
    
    const incrementMinute = () => {
      const newMinute = (minutes + 1) % 60;
      setTime(`${hours.toString().padStart(2, '0')}:${newMinute.toString().padStart(2, '0')}`);
    };
    
    const decrementMinute = () => {
      const newMinute = (minutes - 1 + 60) % 60;
      setTime(`${hours.toString().padStart(2, '0')}:${newMinute.toString().padStart(2, '0')}`);
    };

    return (
      <View style={styles.timePickerContainer}>
        <View style={styles.timePicker}>
          <TouchableOpacity onPress={incrementHour} style={styles.timeButton}>
            <FontAwesome name="chevron-up" size={24} color={Colors[colorScheme ?? 'light'].tint} />
          </TouchableOpacity>
          <Text style={styles.timeDisplay}>{hours.toString().padStart(2, '0')}</Text>
          <TouchableOpacity onPress={decrementHour} style={styles.timeButton}>
            <FontAwesome name="chevron-down" size={24} color={Colors[colorScheme ?? 'light'].tint} />
          </TouchableOpacity>
        </View>
        
        <Text style={styles.timeSeparator}>:</Text>
        
        <View style={styles.timePicker}>
          <TouchableOpacity onPress={incrementMinute} style={styles.timeButton}>
            <FontAwesome name="chevron-up" size={24} color={Colors[colorScheme ?? 'light'].tint} />
          </TouchableOpacity>
          <Text style={styles.timeDisplay}>{minutes.toString().padStart(2, '0')}</Text>
          <TouchableOpacity onPress={decrementMinute} style={styles.timeButton}>
            <FontAwesome name="chevron-down" size={24} color={Colors[colorScheme ?? 'light'].tint} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <FontAwesome name="arrow-left" size={24} color={Colors[colorScheme ?? 'light'].text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Alarm' : 'Alarm Baru'}
        </Text>
        <TouchableOpacity onPress={saveAlarm} style={styles.saveButton}>
          <Text style={styles.saveButtonText}>Simpan</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderTimePicker()}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Label</Text>
          <TextInput
            style={styles.input}
            value={label}
            onChangeText={setLabel}
            placeholder="Nama alarm (contoh: Bangun Pagi)"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ulangi</Text>
            <View style={styles.dayActions}>
              <TouchableOpacity onPress={selectAllDays} style={styles.dayAction}>
                <Text style={styles.dayActionText}>Semua</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={clearAllDays} style={styles.dayAction}>
                <Text style={styles.dayActionText}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.daysContainer}>
            {DAYS_OF_WEEK.map((day) => (
              <TouchableOpacity
                key={day.value}
                style={[
                  styles.dayButton,
                  repeatDays.includes(day.value) && styles.dayButtonActive,
                ]}
                onPress={() => toggleDay(day.value)}
              >
                <Text
                  style={[
                    styles.dayButtonText,
                    repeatDays.includes(day.value) && styles.dayButtonTextActive,
                  ]}
                >
                  {day.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verifikasi</Text>
          <Text style={styles.sectionSubtitle}>
            Pilih tantangan untuk mematikan alarm
          </Text>
          {VERIFICATION_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.optionButton,
                verificationType === option.value && styles.optionButtonActive,
              ]}
              onPress={() => setVerificationType(option.value)}
            >
              <View style={styles.optionContent}>
                <Text style={styles.optionLabel}>{option.label}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </View>
              {verificationType === option.value && (
                <FontAwesome name="check" size={20} color={Colors[colorScheme ?? 'light'].tint} />
              )}
            </TouchableOpacity>
          ))}

          {verificationType !== 'none' && (
            <View style={styles.difficultyContainer}>
              <Text style={styles.difficultyLabel}>Tingkat Kesulitan:</Text>
              <View style={styles.difficultyButtons}>
                {(['easy', 'medium', 'hard'] as const).map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.difficultyButton,
                      verificationDifficulty === level && styles.difficultyButtonActive,
                    ]}
                    onPress={() => setVerificationDifficulty(level)}
                  >
                    <Text
                      style={[
                        styles.difficultyButtonText,
                        verificationDifficulty === level && styles.difficultyButtonTextActive,
                      ]}
                    >
                      {level === 'easy' ? 'Mudah' : level === 'medium' ? 'Sedang' : 'Sulit'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pengaturan Lain</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <FontAwesome name="music" size={20} color={Colors[colorScheme ?? 'light'].tint} />
              <Text style={styles.settingLabel}>Suara</Text>
            </View>
            <View style={styles.soundOptions}>
              {SOUND_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.soundButton,
                    sound === option.value && styles.soundButtonActive,
                  ]}
                  onPress={() => setSound(option.value)}
                >
                  <Text
                    style={[
                      styles.soundButtonText,
                      sound === option.value && styles.soundButtonTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <FontAwesome name="mobile" size={20} color={Colors[colorScheme ?? 'light'].tint} />
              <Text style={styles.settingLabel}>Getar</Text>
            </View>
            <Switch
              value={vibrate}
              onValueChange={setVibrate}
              trackColor={{ false: '#767577', true: Colors[colorScheme ?? 'light'].tint }}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <FontAwesome name="clock-o" size={20} color={Colors[colorScheme ?? 'light'].tint} />
              <Text style={styles.settingLabel}>Snooze</Text>
            </View>
            <View style={styles.snoozeContainer}>
              {snoozeEnabled && (
                <View style={styles.snoozeDurationContainer}>
                  {[3, 5, 10, 15].map((duration) => (
                    <TouchableOpacity
                      key={duration}
                      style={[
                        styles.snoozeButton,
                        snoozeDuration === duration && styles.snoozeButtonActive,
                      ]}
                      onPress={() => setSnoozeDuration(duration)}
                    >
                      <Text
                        style={[
                          styles.snoozeButtonText,
                          snoozeDuration === duration && styles.snoozeButtonTextActive,
                        ]}
                      >
                        {duration}m
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              <Switch
                value={snoozeEnabled}
                onValueChange={setSnoozeEnabled}
                trackColor={{ false: '#767577', true: Colors[colorScheme ?? 'light'].tint }}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#2f95dc',
    borderRadius: 20,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  timePickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 32,
  },
  timePicker: {
    alignItems: 'center',
  },
  timeButton: {
    padding: 12,
  },
  timeDisplay: {
    fontSize: 64,
    fontWeight: '200',
  },
  timeSeparator: {
    fontSize: 64,
    fontWeight: '200',
    marginHorizontal: 8,
    opacity: 0.5,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  dayActions: {
    flexDirection: 'row',
    gap: 8,
  },
  dayAction: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 16,
  },
  dayActionText: {
    fontSize: 12,
    opacity: 0.7,
  },
  daysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayButtonActive: {
    backgroundColor: '#2f95dc',
  },
  dayButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dayButtonTextActive: {
    color: '#fff',
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionButtonActive: {
    borderColor: '#2f95dc',
    backgroundColor: 'rgba(47,149,220,0.1)',
  },
  optionContent: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 13,
    opacity: 0.6,
  },
  difficultyContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 12,
  },
  difficultyLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  difficultyButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  difficultyButton: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 8,
    alignItems: 'center',
  },
  difficultyButtonActive: {
    backgroundColor: '#2f95dc',
  },
  difficultyButtonText: {
    fontSize: 14,
  },
  difficultyButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabel: {
    fontSize: 16,
  },
  soundOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    maxWidth: 200,
    justifyContent: 'flex-end',
  },
  soundButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 16,
  },
  soundButtonActive: {
    backgroundColor: '#2f95dc',
  },
  soundButtonText: {
    fontSize: 12,
  },
  soundButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  snoozeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  snoozeDurationContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  snoozeButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
  },
  snoozeButtonActive: {
    backgroundColor: '#2f95dc',
  },
  snoozeButtonText: {
    fontSize: 12,
  },
  snoozeButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
});
