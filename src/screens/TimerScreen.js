// src/screens/TimerScreen.js

import React, { useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import useCountdown from '../hooks/useCountdown';
import { useAppState } from '../state/AppState';
import { useI18n } from '../i18n';
import { colors, spacing, radius, shadows, typography } from '../theme';
import { todayISO } from '../utils/date';
import { formatTime } from '../utils/format';
import { notify } from '../utils/dialog';
import { cancelTimerEnd, scheduleTimerEnd } from '../utils/notifications';
import { Button, SectionHeader, Sheet } from '../components';

const PRESET_TIMERS = [
  { name: 'İlaç', seconds: 480, icon: '💊' },
  { name: 'Egzersiz', seconds: 1800, icon: '🏃‍♀️' },
  { name: 'Su Molası', seconds: 120, icon: '💧' },
  { name: 'Meditasyon', seconds: 600, icon: '🧘‍♀️' },
];
const MAX_MINUTES = 24 * 60;
const RING = 2 * Math.PI * 86;

export default function TimerScreen() {
  const { t, date } = useI18n();
  const { state, update } = useAppState();
  const history = state.timers;
  const [showModal, setShowModal] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [customMinutes, setCustomMinutes] = useState('');
  const [error, setError] = useState('');
  const pending = useRef(Promise.resolve(null)); // kurulu bildirimin kimliği

  const addHistory = (label, duration, completed) =>
    update('timers', (list) => [
      { id: `t${Date.now()}`, label, duration, date: todayISO(), completed },
      ...list,
    ].slice(0, 50));

  const { timer, running, start, pause, resume, reset, stop } = useCountdown(({ label, total }) => {
    pending.current = Promise.resolve(null);
    addHistory(label, total, true);
    notify(t('⏰ Süre Doldu!'), t(label));
  });
  const timeLeft = timer?.left ?? 0;

  // Önceki bildirim hâlâ kuruluyor olabilir; önce onu bekleyip iptal eder.
  const setReminder = (label, seconds) => {
    pending.current = pending.current.then(async (id) => {
      await cancelTimerEnd(id);
      return label && state.settings.reminders ? scheduleTimerEnd({ title: t('⏰ Süre Doldu!'), body: t(label), channelName: t('Zamanlayıcılar'), seconds }) : null;
    });
  };

  const begin = (label, seconds) => {
    start(label, seconds);
    setReminder(label, seconds);
  };
  const toggle = () => {
    if (running) { pause(); setReminder(null); } else { resume(); setReminder(timer.label, timer.left); }
  };
  const handleReset = () => { reset(); setReminder(null); };
  const handleStop = () => {
    if (timer.left < timer.total) addHistory(timer.label, timer.total - timer.left, false);
    stop();
    setReminder(null);
  };

  const closeModal = () => { setShowModal(false); setError(''); };
  const handleCustomStart = () => {
    const mins = Number(customMinutes);
    if (!customLabel.trim()) { setError(t('Hatırlatıcı adı girin.')); return; }
    if (!Number.isInteger(mins) || mins < 1 || mins > MAX_MINUTES) {
      setError(t('Süre 1 ile {max} dakika arasında tam sayı olmalı.', { max: MAX_MINUTES }));
      return;
    }
    begin(customLabel.trim(), mins * 60);
    setCustomLabel('');
    setCustomMinutes('');
    closeModal();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('⏱️ Hatırlatıcı')}</Text>
          <Text style={styles.headerSub}>{t('İlaç, randevu ve sağlık takibi')}</Text>
        </View>

        {/* Timer Ring */}
        <View style={styles.timerContainer}>
          <View style={styles.ringOuter}>
            <Svg width={200} height={200} style={StyleSheet.absoluteFill}>
              <Circle cx={100} cy={100} r={86} stroke={colors.border} strokeWidth={10} fill="none" />
              {timer && (
                <Circle
                  cx={100} cy={100} r={86}
                  stroke={colors.primary} strokeWidth={10} fill="none" strokeLinecap="round"
                  strokeDasharray={[RING, RING]}
                  strokeDashoffset={RING * (1 - timer.left / timer.total)}
                  transform="rotate(-90 100 100)"
                />
              )}
            </Svg>
            <Text style={styles.timeText}>{formatTime(timeLeft)}</Text>
            <Text style={styles.timeLabel} numberOfLines={1}>
              {!timer ? t('Hazır') : `${running ? '' : '⏸ '}${t(timer.label)}`}
            </Text>
          </View>

          {/* Controls */}
          <View style={styles.controls}>
            {!timer ? (
              <Button title={t('Özel Zamanlayıcı +')} onPress={() => setShowModal(true)} />
            ) : (
              <View style={styles.controlRow}>
                <TouchableOpacity style={styles.controlBtn} onPress={handleReset}>
                  <Text style={styles.controlBtnText}>↺</Text>
                  <Text style={styles.controlBtnLabel}>{t('Sıfırla')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.mainControlBtn, running && styles.pauseBtn]}
                  onPress={toggle}
                  accessibilityLabel={running ? t('Duraklat') : t('Devam et')}
                >
                  <Text style={styles.mainControlText}>{running ? '⏸' : '▶'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.controlBtn} onPress={handleStop}>
                  <Text style={styles.controlBtnText}>⏹</Text>
                  <Text style={styles.controlBtnLabel}>{t('Durdur')}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Presets */}
        <SectionHeader title={t('Hızlı Başlat')} />
        <View style={styles.presets}>
          {PRESET_TIMERS.map(preset => (
            <TouchableOpacity
              key={preset.name}
              style={styles.presetCard}
              onPress={() => begin(preset.name, preset.seconds)}
              activeOpacity={0.8}
            >
              <Text style={styles.presetIcon}>{preset.icon}</Text>
              <Text style={styles.presetLabel}>{t('{name} ({n} dk)', { name: t(preset.name), n: preset.seconds / 60 })}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* History */}
        <SectionHeader title={t('Geçmiş ({n})', { n: history.length })} />
        <View style={styles.historyList}>
          {history.length === 0 && <Text style={styles.headerSub}>{t('Tamamlanan zamanlayıcılar burada görünür.')}</Text>}
          {history.slice(0, 5).map(item => (
            <View key={item.id} style={styles.historyItem}>
              <View style={[styles.historyDot, { backgroundColor: item.completed ? colors.success : colors.warning }]} />
              <View style={styles.historyInfo}>
                <Text style={styles.historyLabel}>{t(item.label)}</Text>
                <Text style={styles.historyMeta}>{formatTime(item.duration)} · {date(item.date)}</Text>
              </View>
              <Text style={styles.historyStatus}>{item.completed ? '✅' : '⚠️'}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Custom Timer Modal */}
      <Sheet visible={showModal} onClose={closeModal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('Özel Zamanlayıcı')}</Text>
            <TouchableOpacity onPress={closeModal} accessibilityLabel={t('Kapat')}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.modalBody}>
            <Text style={styles.inputLabel}>{t('Hatırlatıcı Adı')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('Örn: İlaç Zamanı')}
              placeholderTextColor={colors.textLight}
              value={customLabel}
              onChangeText={setCustomLabel}
            />
            <Text style={styles.inputLabel}>{t('Süre (Dakika)')}</Text>
            <TextInput
              style={styles.input}
              placeholder={t('Örn: 30')}
              placeholderTextColor={colors.textLight}
              keyboardType="numeric"
              value={customMinutes}
              onChangeText={setCustomMinutes}
            />
            {!!error && <Text style={styles.error}>{error}</Text>}
            <Button title={t('Başlat')} onPress={handleCustomStart} style={{ marginTop: spacing.lg }} />
          </View>
      </Sheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  header: { marginBottom: spacing.lg },
  headerTitle: { ...typography.h2, color: colors.text },
  headerSub: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },

  timerContainer: { alignItems: 'center', marginBottom: spacing.xl },
  ringOuter: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  timeText: { fontSize: 44, fontWeight: '800', color: colors.text, fontVariant: ['tabular-nums'] },
  timeLabel: { ...typography.caption, color: colors.textSecondary, marginTop: 4, maxWidth: 130 },

  controls: { width: '100%', alignItems: 'center' },
  controlRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  controlBtn: { alignItems: 'center', padding: spacing.sm },
  controlBtnText: { fontSize: 28, color: colors.textSecondary },
  controlBtnLabel: { ...typography.caption, color: colors.textSecondary, marginTop: 4, textTransform: 'none' },
  mainControlBtn: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    ...shadows.strong,
  },
  pauseBtn: { backgroundColor: colors.warning },
  mainControlText: { fontSize: 28 },

  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  presetCard: {
    flex: 1, minWidth: '45%',
    backgroundColor: colors.primaryLight, borderRadius: radius.md,
    padding: spacing.md, alignItems: 'center',
    borderWidth: 1, borderColor: colors.primary + '30',
  },
  presetIcon: { fontSize: 26, marginBottom: 6 },
  presetLabel: { ...typography.bodySmall, color: colors.primary, textAlign: 'center', fontWeight: '600' },

  historyList: { gap: spacing.xs, marginBottom: spacing.md },
  historyItem: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.surface, padding: spacing.md,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
  },
  historyDot: { width: 10, height: 10, borderRadius: 5 },
  historyInfo: { flex: 1 },
  historyLabel: { ...typography.label, color: colors.text },
  historyMeta: { ...typography.bodySmall, color: colors.textSecondary },
  historyStatus: { fontSize: 18 },

  error: { ...typography.bodySmall, color: colors.error, marginTop: spacing.sm },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  modalTitle: { ...typography.h3, color: colors.text },
  modalClose: { fontSize: 20, color: colors.textSecondary },
  modalBody: { padding: spacing.md },
  inputLabel: { ...typography.label, color: colors.text, marginBottom: spacing.xs, marginTop: spacing.md },
  input: {
    backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border,
    borderRadius: radius.md, padding: spacing.md, ...typography.body, color: colors.text,
  },
});
