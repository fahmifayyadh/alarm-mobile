import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import { Alarm } from '@/types/alarm';
import { AlarmStorage } from '@/services/storage';
import { NotificationService } from '@/services/notifications';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function AlarmListScreen() {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const router = useRouter();
  const colorScheme = useColorScheme();

  const loadAlarms = useCallback(async () => {
    const loadedAlarms = await AlarmStorage.getAlarms();
    // Sort alarms by time
    const sortedAlarms = loadedAlarms.sort((a, b) => {
      const timeA = a.time.replace(':', '');
      const timeB = b.time.replace(':', '');
      return parseInt(timeA) - parseInt(timeB);
    });
    setAlarms(sortedAlarms);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAlarms();
    }, [loadAlarms])
  );

  useEffect(() => {
    // Request notification permissions
    NotificationService.requestPermissions();
  }, []);

  const toggleAlarm = async (alarm: Alarm) => {
    const updatedAlarm = await AlarmStorage.toggleAlarm(alarm.id);
    if (updatedAlarm) {
      if (updatedAlarm.isActive) {
        await NotificationService.scheduleAlarm(updatedAlarm);
      } else {
        await NotificationService.cancelAlarm(updatedAlarm.id);
      }
      loadAlarms();
    }
  };

  const deleteAlarm = (alarm: Alarm) => {
    Alert.alert(
      'Hapus Alarm',
      `Apakah Anda yakin ingin menghapus alarm ${alarm.time}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            await NotificationService.cancelAlarm(alarm.id);
            await AlarmStorage.deleteAlarm(alarm.id);
            loadAlarms();
          },
        },
      ]
    );
  };

  const formatDays = (days: number[]) => {
    if (days.length === 0) return 'Sekali';
    if (days.length === 7) return 'Setiap hari';
    if (days.length === 5 && days.every(d => d >= 1 && d <= 5)) return 'Sen-Jum';
    if (days.length === 2 && days.includes(0) && days.includes(6)) return 'Akhir pekan';
    
    const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    return days.map(d => dayLabels[d]).join(', ');
  };

  const renderAlarmItem = ({ item }: { item: Alarm }) => (
    <View style={styles.alarmItem}>
      <TouchableOpacity
        style={styles.alarmContent}
        onPress={() => router.push(`/alarm/edit/${item.id}`)}
      >
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{item.time}</Text>
          <Text style={styles.labelText}>{item.label}</Text>
        </View>
        <View style={styles.detailsContainer}>
          <Text style={styles.daysText}>{formatDays(item.repeatDays)}</Text>
          <Text style={styles.verificationText}>
            <FontAwesome name="lock" size={12} color={Colors[colorScheme ?? 'light'].text} />
            {' '}{item.verificationType === 'none' ? 'Mudah' : item.verificationType}
          </Text>
        </View>
      </TouchableOpacity>
      
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.toggleButton, item.isActive && styles.toggleButtonActive]}
          onPress={() => toggleAlarm(item)}
        >
          <FontAwesome
            name={item.isActive ? 'bell' : 'bell-slash'}
            size={20}
            color={item.isActive ? '#fff' : Colors[colorScheme ?? 'light'].text}
          />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteAlarm(item)}
        >
          <FontAwesome name="trash" size={20} color="#ff4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Alarm Saya</Text>
        <Text style={styles.headerSubtitle}>
          {alarms.filter(a => a.isActive).length} alarm aktif
        </Text>
      </View>

      {alarms.length === 0 ? (
        <View style={styles.emptyContainer}>
          <FontAwesome name="bell-o" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Belum ada alarm</Text>
          <Text style={styles.emptySubtext}>
            Tambahkan alarm untuk memastikan kamu bangun tepat waktu
          </Text>
        </View>
      ) : (
        <FlatList
          data={alarms}
          renderItem={renderAlarmItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push('/alarm/create')}
      >
        <FontAwesome name="plus" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 16,
    opacity: 0.7,
    marginTop: 4,
  },
  listContainer: {
    padding: 20,
  },
  alarmItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  alarmContent: {
    flex: 1,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  timeText: {
    fontSize: 36,
    fontWeight: '300',
  },
  labelText: {
    fontSize: 16,
    opacity: 0.7,
  },
  detailsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  daysText: {
    fontSize: 14,
    opacity: 0.6,
  },
  verificationText: {
    fontSize: 14,
    opacity: 0.6,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#2f95dc',
  },
  deleteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,68,68,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    opacity: 0.5,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.4,
  },
  addButton: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2f95dc',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
