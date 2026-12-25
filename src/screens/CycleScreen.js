// src/screens/CycleScreen.js

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { symptomOptions } from '../data/mockData';
import { useAppState } from '../state/AppState';
import { useI18n } from '../i18n';
import { colors, spacing, radius, shadows, typography } from '../theme';
import { DEFAULT_CYCLE, summarizeCycle } from '../utils/cycle';
import { formatDayMonth, formatMonth, monthGrid, todayISO } from '../utils/date';
import { Button, CategoryChip, Notice, SectionHeader } from '../components';

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

function headline({ next, daysLeft }, t) {
  if (!next) return t('Henüz kayıt yok');
  if (daysLeft > 0) return t('Yaklaşık {n} gün kaldı', { n: daysLeft });
  return daysLeft === 0 ? t('Bugün bekleniyor') : t('{n} gün gecikti', { n: -daysLeft });
}

export default function CycleScreen() {
  const { t, date, lang } = useI18n();
  const { state, update } = useAppState();
  const { periodDays, symptoms } = state;
  const today = todayISO();
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => {
    const [y, m] = today.split('-').map(Number);
    return { y, m: m - 1 };
  });

  const cycle = summarizeCycle(periodDays, today);
  const isPeriod = periodDays.includes(selected);
  const daySymptoms = symptoms[selected] ?? [];
  const isCurrentMonth = today.startsWith(`${month.y}-${String(month.m + 1).padStart(2, '0')}`);

  const shiftMonth = (n) => setMonth(({ y, m }) => {
    const d = new Date(y, m + n, 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  const togglePeriod = () =>
    update('periodDays', (days) => (
      days.includes(selected) ? days.filter((d) => d !== selected) : [...days, selected].sort()));

  const toggleSymptom = (name) =>
    update('symptoms', (all) => {
      const current = all[selected] ?? [];
      const nextList = current.includes(name) ? current.filter((s) => s !== name) : [...current, name];
      const { [selected]: _, ...rest } = all;
      return nextList.length ? { ...rest, [selected]: nextList } : rest;
    });

  const longest = Math.max(...cycle.cycles.map((c) => c.length), 1);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Özet */}
        <View style={styles.summary}>
          <Text style={styles.summaryLabel}>{t('SONRAKİ ADET')}</Text>
          <Text style={styles.summaryTitle}>{headline(cycle, t)}</Text>
          <Text style={styles.summaryText}>
            {cycle.next
              ? t('Tahmini {date} · Döngünün {n}. günü', { date: date(cycle.next), n: cycle.cycleDay })
              : t('Takvimden adet günlerini işaretle, tahmin burada görünsün.')}
          </Text>
          {cycle.next && (
            <Text style={styles.summaryText}>
              {cycle.average
                ? t('Ortalama döngün {n} gün', { n: cycle.average })
                : t('Henüz tek kayıt var, {n} gün varsayıldı', { n: DEFAULT_CYCLE })}
            </Text>
          )}
        </View>

        {/* Takvim */}
        <View style={[styles.card, shadows.card]}>
          <View style={styles.monthRow}>
            <TouchableOpacity onPress={() => shiftMonth(-1)} style={styles.monthBtn} accessibilityLabel={t('Önceki ay')}>
              <Text style={styles.monthArrow}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.monthTitle}>{formatMonth(month.y, month.m, lang)}</Text>
            <TouchableOpacity
              onPress={() => shiftMonth(1)}
              disabled={isCurrentMonth}
              style={[styles.monthBtn, isCurrentMonth && styles.faded]}
              accessibilityLabel={t('Sonraki ay')}
            >
              <Text style={styles.monthArrow}>›</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.grid}>
            {WEEKDAYS.map((d) => <Text key={d} style={styles.weekday}>{t(d)}</Text>)}
            {monthGrid(month.y, month.m).map((iso, i) => {
              if (!iso) return <View key={`b${i}`} style={styles.cell} />;
              const marked = periodDays.includes(iso);
              const future = iso > today;
              return (
                <TouchableOpacity
                  key={iso}
                  style={styles.cell}
                  disabled={future}
                  onPress={() => setSelected(iso)}
                  accessibilityLabel={marked ? `${date(iso)}, ${t('adet günü')}` : date(iso)}
                  accessibilityState={{ selected: iso === selected }}
                >
                  <View style={[
                    styles.day,
                    marked && styles.dayPeriod,
                    iso === cycle.next && styles.dayNext,
                    iso === selected && styles.daySelected,
                  ]}
                  >
                    <Text style={[
                      styles.dayText,
                      future && { color: colors.textLight },
                      iso === today && styles.dayToday,
                      marked && { color: '#fff' },
                    ]}
                    >
                      {Number(iso.slice(8))}
                    </Text>
                  </View>
                  <View style={[styles.dot, symptoms[iso] && { backgroundColor: colors.secondary }]} />
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={styles.legend}>
            <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
            <Text style={styles.legendText}>{t('Adet')}</Text>
            <View style={[styles.legendDot, { backgroundColor: colors.secondary }]} />
            <Text style={styles.legendText}>{t('Belirti')}</Text>
            <View style={[styles.legendDot, styles.dayNext]} />
            <Text style={styles.legendText}>{t('Tahmin')}</Text>
          </View>
        </View>

        {/* Seçili gün */}
        <SectionHeader title={date(selected)} />
        <Button
          title={isPeriod ? t('Adet işaretini kaldır') : t('Adet günü olarak işaretle')}
          variant={isPeriod ? 'outline' : 'primary'}
          onPress={togglePeriod}
        />
        <Text style={styles.label}>{t('Belirtiler')}</Text>
        <View style={styles.chips}>
          {symptomOptions.map((s) => (
            <CategoryChip key={s} label={t(s)} selected={daySymptoms.includes(s)} onPress={() => toggleSymptom(s)} />
          ))}
        </View>

        {/* Geçmiş döngüler */}
        <SectionHeader title={t('Geçmiş Döngüler')} />
        <View style={[styles.card, shadows.card]}>
          {cycle.cycles.length === 0
            ? <Text style={styles.muted}>{t('En az iki adet kaydı olunca döngü uzunlukların burada çizilir.')}</Text>
            : cycle.cycles.map((c) => (
                <View key={c.start} style={styles.barRow}>
                  <Text style={styles.barLabel}>{formatDayMonth(c.start, lang)}</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.bar, { width: `${(c.length / longest) * 100}%` }]} />
                  </View>
                  <Text style={styles.barValue}>{t('{n} gün', { n: c.length })}</Text>
                </View>
              ))}
        </View>

        {cycle.outOfRange && (
          <Notice icon="🩺" style={styles.notice}>
            {t('Ortalama döngün 21-35 gün aralığının dışında. Bu tek başına hastalık demek değil, ama bir doktora danışman iyi olur.')}
          </Notice>
        )}
        <Notice style={styles.notice}>
          {t('Tahmin yalnızca geçmiş kayıtların ortalamasıdır. Doğum kontrolü ya da gebelik planlaması için kullanma.')}
        </Notice>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },

  summary: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: spacing.lg, marginBottom: spacing.md },
  summaryLabel: { ...typography.caption, color: 'rgba(255,255,255,0.85)', marginBottom: 6 },
  summaryTitle: { ...typography.h1, color: '#fff', marginBottom: 6 },
  summaryText: { ...typography.body, color: 'rgba(255,255,255,0.92)' },

  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border,
  },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  monthBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  monthArrow: { fontSize: 28, color: colors.primary },
  monthTitle: { ...typography.h3, color: colors.text },
  faded: { opacity: 0.25 },

  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: `${100 / 7}%`, textAlign: 'center', ...typography.caption, color: colors.textSecondary, marginBottom: 6 },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 3 },
  day: {
    width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
  dayPeriod: { backgroundColor: colors.primary },
  dayNext: { borderColor: colors.accent, borderWidth: 2, borderStyle: 'dashed' },
  daySelected: { borderColor: colors.text, borderStyle: 'solid' },
  dayText: { fontSize: 15, color: colors.text },
  dayToday: { fontWeight: '800', color: colors.primary },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 2 },
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: spacing.sm },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  legendText: { ...typography.bodySmall, color: colors.textSecondary, marginRight: spacing.sm },

  label: { ...typography.label, color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  muted: { ...typography.body, color: colors.textSecondary },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 6 },
  barLabel: { ...typography.bodySmall, color: colors.textSecondary, width: 94 },
  barTrack: { flex: 1, height: 12, borderRadius: 6, backgroundColor: colors.primaryLight, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 6, backgroundColor: colors.primary },
  barValue: { ...typography.label, color: colors.text, width: 52, textAlign: 'right' },
  notice: { marginTop: spacing.md },
});
