// src/screens/ExerciseScreen.js

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Vibration } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { programs, programSeconds } from '../data/exercises';
import useCountdown from '../hooks/useCountdown';
import { useI18n } from '../i18n';
import { useAppState } from '../state/AppState';
import { colors, spacing, radius, shadows, typography } from '../theme';
import { todayISO } from '../utils/date';
import { formatTime } from '../utils/format';
import { GOAL_MINUTES, GOAL_STRENGTH_DAYS, weekSummary } from '../utils/workout';
import { Button, CategoryChip, Notice, SectionHeader, Sheet } from '../components';
import Ring from '../components/Ring';

const QUICK_MINUTES = [10, 20, 30];
const TAGS = { cardio: 'Tempolu', strength: 'Güçlenme', gentle: 'Hafif' };

export default function ExerciseScreen() {
  const { state, update } = useAppState();
  const { t, date, lang } = useI18n();
  const [active, setActive] = useState(null);
  const pick = (pair) => pair[lang === 'en' ? 1 : 0];

  const today = todayISO();
  const week = weekSummary(state.workouts, today);
  const onPeriod = state.periodDays.includes(today);
  // Adet gününde hafif program en üste gelir; diğerleri yine açıktır.
  const list = onPeriod ? [...programs].sort((a, b) => (b.id === 'period') - (a.id === 'period')) : programs;

  const log = (entry) =>
    update('workouts', (all) => [{ id: `w${Date.now()}`, date: todayISO(), ...entry }, ...all].slice(0, 300));
  const remove = (id) => update('workouts', (all) => all.filter((w) => w.id !== id));
  const titleOf = (w) => {
    const program = programs.find((p) => p.id === w.program);
    return program ? pick(program.title) : t('Tempolu hareket');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.headerTitle}>{t('🏃‍♀️ Egzersiz')}</Text>
        <Text style={styles.headerSub}>{t('Kısa programlar ve haftalık hareket hedefi')}</Text>

        <View style={[styles.card, shadows.card, styles.gapTop]}>
          <Text style={styles.cardTitle}>{t('Bu Hafta')}</Text>
          <Goal label={t('Tempolu hareket')} value={week.minutes} goal={GOAL_MINUTES} text={t('{n}/{goal} dk', { n: week.minutes, goal: GOAL_MINUTES })} />
          <Goal label={t('Güçlenme')} value={week.strengthDays} goal={GOAL_STRENGTH_DAYS} text={t('{n}/{goal} gün', { n: week.strengthDays, goal: GOAL_STRENGTH_DAYS })} />
          <Text style={styles.muted}>{t('Dünya Sağlık Örgütü’nün yetişkinler için önerdiği haftalık alt sınır. Az hareket de hiç hareketten iyidir.')}</Text>
          <Text style={styles.label}>{t('Dışarıda tempolu hareket ettiysen ekle')}</Text>
          <View style={styles.chips}>
            {QUICK_MINUTES.map((n) => (
              <CategoryChip key={n} label={t('+{n} dk', { n })} onPress={() => log({ kind: 'cardio', minutes: n })} />
            ))}
          </View>
        </View>

        <SectionHeader title={t('Programlar')} />
        {list.map((p) => (
          <TouchableOpacity key={p.id} style={[styles.program, shadows.card]} activeOpacity={0.85} onPress={() => setActive(p)}>
            <Text style={styles.icon}>{p.icon}</Text>
            <View style={styles.flex}>
              <Text style={styles.programTitle}>{pick(p.title)}</Text>
              <Text style={styles.muted}>
                {t('{n} dk', { n: Math.round(programSeconds(p) / 60) })} · {t(TAGS[p.kind])}
                {onPeriod && p.id === 'period' ? ` · ${t('Bugün için')}` : ''}
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}

        <Notice icon="🩺" style={styles.gapTop}>
          {t('Gebeysen, yeni doğum yaptıysan, ameliyat olduysan, kalp hastalığın varsa ya da kanser tedavisi görüyorsan önce doktoruna sor. Göğüs ağrısı, nefes darlığı ya da baş dönmesi olursa hemen bırak; geçmezse 112’yi ara.')}
        </Notice>

        <SectionHeader title={t('Son Hareketler')} />
        {state.workouts.length === 0 && <Text style={styles.muted}>{t('Bitirdiğin programlar burada görünür.')}</Text>}
        {state.workouts.slice(0, 7).map((w) => (
          <View key={w.id} style={styles.historyItem}>
            <View style={styles.flex}>
              <Text style={styles.historyTitle}>{titleOf(w)}</Text>
              <Text style={styles.muted}>{t('{n} dk', { n: w.minutes })} · {date(w.date)}</Text>
            </View>
            <TouchableOpacity onPress={() => remove(w.id)} style={styles.remove} accessibilityRole="button" accessibilityLabel={t('{name} kaydını sil', { name: titleOf(w) })}>
              <Text style={styles.removeText}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      <Sheet visible={!!active} onClose={() => setActive(null)}>
        {active && (
          <Player
            key={active.id}
            program={active}
            pick={pick}
            onClose={() => setActive(null)}
            onFinish={(minutes) => log({ program: active.id, kind: active.kind, minutes })}
          />
        )}
      </Sheet>
    </SafeAreaView>
  );
}

function Goal({ label, value, goal, text }) {
  return (
    <View style={styles.goal} accessible accessibilityLabel={`${label}: ${text}`}>
      <View style={styles.goalRow}>
        <Text style={styles.goalLabel}>{label}</Text>
        <Text style={styles.goalValue}>{text}</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${Math.min(100, (value / goal) * 100)}%` }]} />
      </View>
    </View>
  );
}

function Player({ program, pick, onClose, onFinish }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(-1); // -1: tanıtım, steps.length: bitti
  const [saved, setSaved] = useState(0);
  const worked = useRef(0); // ısınma dışında gerçekten geçen saniye
  const step = program.steps[index];
  const next = program.steps[index + 1];

  // Adım bitince de atlanınca da buradan geçer; atlanan süre sayılmaz.
  const advance = (seconds) => {
    if (!step.warmup) worked.current += seconds;
    Vibration.vibrate(200);
    setIndex(index + 1);
    if (next) {
      start(pick(next.name), next.seconds);
      return;
    }
    stop();
    const minutes = Math.round(worked.current / 60);
    setSaved(minutes);
    if (minutes > 0) onFinish(minutes);
  };
  const { timer, running, start, pause, resume, stop } = useCountdown(({ total }) => advance(total));

  // Program sürerken ekran kapanmasın.
  const playing = !!step;
  useEffect(() => {
    if (!playing) return undefined;
    activateKeepAwakeAsync('exercise').catch(() => {});
    return () => { Promise.resolve(deactivateKeepAwake('exercise')).catch(() => {}); };
  }, [playing]);

  const begin = () => {
    worked.current = 0;
    setIndex(0);
    start(pick(program.steps[0].name), program.steps[0].seconds);
  };

  return (
    <View style={styles.safe}>
      <TouchableOpacity onPress={onClose} style={styles.close} accessibilityRole="button">
        <Text style={styles.closeText}>{t('✕ Kapat')}</Text>
      </TouchableOpacity>

      {index === -1 && (
        <ScrollView contentContainerStyle={styles.player}>
          <Text style={styles.bigIcon}>{program.icon}</Text>
          <Text style={styles.playerTitle}>{pick(program.title)}</Text>
          <Text style={styles.how}>{pick(program.note)}</Text>
          <Button title={t('Başlat')} onPress={begin} style={styles.wide} />
          <View style={styles.wide}>
            {[...new Map(program.steps.filter((s) => !s.rest).map((s) => [pick(s.name).replace(/ \(.*/, ''), s])).entries()].map(([name, s]) => (
              <View key={name} style={styles.preview}>
                <Text style={styles.historyTitle}>{name}</Text>
                <Text style={styles.muted}>{pick(s.how)}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {step && (
        <ScrollView contentContainerStyle={styles.player}>
          <Text style={styles.muted}>{t('Adım {i}/{total}', { i: index + 1, total: program.steps.length })}</Text>
          <Text style={styles.playerTitle}>{pick(step.name)}</Text>
          <Ring progress={timer ? timer.left / timer.total : 0} color={step.rest ? colors.success : colors.primary}>
            <Text style={styles.time}>{formatTime(timer?.left ?? 0)}</Text>
          </Ring>
          <Text style={styles.how}>{pick(step.how)}</Text>
          <Button title={running ? t('Duraklat') : t('Devam et')} onPress={running ? pause : resume} style={styles.wide} />
          <Button title={t('Bu adımı atla')} variant="outline" onPress={() => advance(timer ? timer.total - timer.left : 0)} style={styles.wide} />
          {next && <Text style={styles.muted}>{t('Sırada: {name}', { name: pick(next.name) })}</Text>}
        </ScrollView>
      )}

      {index === program.steps.length && (
        <View style={styles.player}>
          <Text style={styles.bigIcon}>🌸</Text>
          <Text style={styles.playerTitle}>{t('Bitti, eline sağlık')}</Text>
          <Text style={styles.how}>
            {saved > 0 ? t('{n} dakika kaydedildi.', { n: saved }) : t('Bir dakikadan kısa sürdüğü için kaydedilmedi.')}
          </Text>
          <Button title={t('Tamam')} onPress={onClose} style={styles.wide} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  headerTitle: { ...typography.h2, color: colors.text },
  headerSub: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },
  gapTop: { marginTop: spacing.md },
  muted: { ...typography.bodySmall, color: colors.textSecondary },
  label: { ...typography.label, color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', gap: spacing.sm },

  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  cardTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.sm },
  goal: { marginBottom: spacing.md },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  goalLabel: { ...typography.label, color: colors.text },
  goalValue: { ...typography.label, color: colors.primary },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.primaryLight, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 5, backgroundColor: colors.primary },

  program: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface,
    borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm,
  },
  icon: { fontSize: 28 },
  programTitle: { ...typography.label, fontSize: 15, color: colors.text, marginBottom: 3 },
  arrow: { fontSize: 24, color: colors.primary },

  historyItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: spacing.md,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.xs,
  },
  historyTitle: { ...typography.label, color: colors.text },
  remove: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  removeText: { fontSize: 16, color: colors.textSecondary },

  close: { padding: spacing.md, alignSelf: 'flex-start' },
  closeText: { ...typography.label, color: colors.primary, fontSize: 15 },
  player: { alignItems: 'center', padding: spacing.lg, paddingTop: spacing.sm, gap: spacing.md, width: '100%', maxWidth: 520, alignSelf: 'center' },
  playerTitle: { ...typography.h1, color: colors.text, textAlign: 'center' },
  bigIcon: { fontSize: 56 },
  how: { ...typography.body, fontSize: 17, lineHeight: 25, color: colors.text, textAlign: 'center' },
  time: { fontSize: 44, fontWeight: '800', color: colors.text, fontVariant: ['tabular-nums'] },
  wide: { width: '100%' },
  preview: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
});
