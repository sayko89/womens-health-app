// src/utils/dialog.js — Alert.alert web'de hiçbir şey yapmadığı için tarayıcı karşılığı

import { Alert, Platform } from 'react-native';

export function notify(title, message = '') {
  if (Platform.OS === 'web') window.alert([title, message].filter(Boolean).join('\n\n'));
  else Alert.alert(title, message);
}

export function confirm({ title, message, confirmLabel, cancelLabel, onConfirm }) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: cancelLabel, style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
