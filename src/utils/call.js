// src/utils/call.js

import { Linking } from 'react-native';
import { notify } from './dialog';

export const call = (number, t) =>
  Linking.openURL(`tel:${number}`).catch(() =>
    notify(t('Arama başlatılamadı'), t('Lütfen {number} numarasını elle arayın.', { number })));
