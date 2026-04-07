import React, { useState, useEffect } from 'react';
import { StyleSheet, TouchableOpacity, Switch, ScrollView, Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import { FontAwesome } from '@expo/vector-icons';
import { AlarmStorage } from '@/services/storage';
import { NotificationService } from '@/services/notifications';
import { AudioService } from '@/services/audio';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function SettingsScreen() {
  const [alarmCount, setAlarmCount] = useState(0);
  const [activeAlarmCount, setActiveAlarmCount] = useState(0);
  const colorScheme = useColorScheme();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const alarms = await AlarmStorage.getAlarms();
    setAlarmCount(alarms.length);
    setActiveAlarmCount(alarms.filter(a => a.isActive).length);
  };

  const clearAllAlarms = () => {
    Alert.alert(
      'Hapus Semua Alarm',
      'Apakah Anda yakin ingin menghapus semua alarm?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            await NotificationService.cancelAllAlarms();
            await AlarmStorage.clearAllAlarms();
            loadStats();
          },
        },
      ]
    );
  };

  const testAlarm = async () => {
    // Play test sound
    await AudioService.playAlarmSound({
      id: 'test',
      time: '00:00',
      label: 'Test Alarm',
      isActive: true,
      repeatDays: [],
      verificationType: 'none',
      verificationDifficulty: 'easy',
      sound: 'default',
      vibrate: true,
      snoozeEnabled: false,
      snoozeDuration: 5,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    } as any);

    // Stop after 3 seconds
    setTimeout(() => {
      AudioService.stopAlarmSound();
    }, 3000);
  };

  const renderSettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
    rightElement,
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
  }) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingIcon}>
        <FontAwesome
          name={icon as any}
          size={20}
          color={Colors[colorScheme ?? 'light'].tint}
        />
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && (
          <Text style={styles.settingSubtitle}>{subtitle}</Text>
        )}
      </View>
      {rightElement}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pengaturan</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Stats Section */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{alarmCount}</Text>
            <Text style={styles.statLabel}>Total Alarm</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{activeAlarmCount}</Text>
            <Text style={styles.statLabel}>Alarm Aktif</Text>
          </View>
        </View>

        {/* General Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Umum</Text>
          {renderSettingItem({
            icon: 'bell',
            title: 'Test Alarm',
            subtitle: 'Dengarkan suara alarm',
            onPress: testAlarm,
          })}
          {renderSettingItem({
            icon: 'trash',
            title: 'Hapus Semua Alarm',
            subtitle: 'Hapus semua data alarm',
            onPress: clearAllAlarms,
          })}
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tentang</Text>
          {renderSettingItem({
            icon: 'info-circle',
            title: 'Versi Aplikasi',
            subtitle: '1.0.0',
          })}
          {renderSettingItem({
            icon: 'shield',
            title: 'Keamanan Alarm',
            subtitle: 'Dengan verifikasi untuk mencegah tidur lagi',
          })}
        </View>

        {/* Tips Section */}
        <View style={styles.tipsContainer}>
          <FontAwesome name="lightbulb-o" size={24} color="#ff9500" />
          <Text style={styles.tipsTitle}>Tips</Text>
          <Text style={styles.tipsText}>
            Gunakan verifikasi matematika dengan tingkat kesulitan tinggi untuk
            memastikan Anda benar-benar terbangun. Atau gunakan tantangan goyang
            jika Anda mudah kembali tidur.
          </Text>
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
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    margin: 20,
    padding: 20,
    backgroundColor: 'rgba(47,149,220,0.1)',
    borderRadius: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2f95dc',
  },
  statLabel: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    opacity: 0.8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: 13,
    opacity: 0.5,
    marginTop: 2,
  },
  tipsContainer: {
    margin: 20,
    padding: 20,
    backgroundColor: 'rgba(255,149,0,0.1)',
    borderRadius: 16,
    alignItems: 'center',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 20,
  },
});
