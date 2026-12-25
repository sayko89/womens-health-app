// src/utils/notifications.js — zamanlayıcı bitince cihazda yerel bildirim

import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const CHANNEL = 'timers';

// Bildirim kurulamazsa zamanlayıcı yine çalışır; bu yüzden hata yerine null döner.
export async function scheduleTimerEnd(label, seconds) {
  if (Platform.OS === 'web') return null;
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: 'Zamanlayıcılar',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    const { granted } = await Notifications.requestPermissionsAsync();
    if (!granted) return null;
    return await Notifications.scheduleNotificationAsync({
      content: { title: '⏰ Süre doldu', body: label, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, seconds),
        channelId: CHANNEL,
      },
    });
  } catch (e) {
    console.warn('Bildirim kurulamadı:', e.message);
    return null;
  }
}

export async function cancelTimerEnd(id) {
  if (!id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch (e) {
    console.warn('Bildirim iptal edilemedi:', e.message);
  }
}
