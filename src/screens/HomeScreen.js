// src/screens/HomeScreen.js

import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppState } from '../state/AppState';
import { summarizeCycle } from '../utils/cycle';
import { todayISO } from '../utils/date';
import { call } from '../utils/call';
import { useI18n } from '../i18n';
import { colors, spacing, radius, shadows, typography } from '../theme';

const modules = [
  {
    id: 'education',
    icon: '📚',
    title: 'Eğitim Merkezi',
    subtitle: 'Kanser farkındalığı & sağlıklı yaşam',
    color: '#E91E8C',
    bg: '#FCE4F3',
    tab: 'Education',
  },
  {
    id: 'exercise',
    icon: '🏃‍♀️',
    title: 'Egzersiz',
    subtitle: 'Kısa programlar, haftalık hedef',
    color: '#9C27B0',
    bg: '#F3E5F5',
    tab: 'Exercise',
  },
  {
    id: 'upload',
    icon: '🧪',
    title: 'Test Yükle',
    subtitle: 'Lab sonuçlarını tek listede tut',
    color: '#3B82F6',
    bg: '#EFF6FF',
    tab: 'Upload',
  },
  {
    id: 'timer',
    icon: '⏱️',
    title: 'Hatırlatıcı',
    subtitle: 'İlaç & randevu zamanlayıcısı',
    color: '#10B981',
    bg: '#ECFDF5',
    tab: 'Timer',
  },
];

const quickTips = [
  { icon: '🎗️', text: 'Ayda bir kendi kendine meme muayenesi yapın' },
  { icon: '🗓️', text: '30-65 yaş arasındaysanız 5 yılda bir HPV testi ücretsiz' },
  { icon: '🚶‍♀️', text: 'Düzenli yürüyüş kanser riskini azaltmaya yardımcı olur' },
];

const hotlines = [
  { number: '112', title: 'Acil Çağrı', subtitle: 'Acil durumda hemen arayın', icon: '🆘', urgent: true },
  { number: '182', title: 'MHRS Randevu', subtitle: 'Hastane ve aile hekimi randevusu', icon: '🏥' },
];

function cycleSubtitle({ next, daysLeft }, t) {
  if (!next) return t('İlk adet gününü işaretleyerek başla');
  if (daysLeft > 0) return t('Sonraki adete yaklaşık {n} gün', { n: daysLeft });
  return daysLeft === 0 ? t('Adet bugün bekleniyor') : t('Beklenen günden {n} gün geçti', { n: -daysLeft });
}

export default function HomeScreen({ navigation }) {
  const { t } = useI18n();
  const { state } = useAppState();
  const cycle = summarizeCycle(state.periodDays, todayISO());
  const awarenessMonth = new Date().getMonth() === 9;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{t('Merhaba 👋')}</Text>
            <Text style={styles.tagline}>{t('Sağlığın için buradayız')}</Text>
          </View>
          <TouchableOpacity
            style={styles.profileBtn}
            accessibilityLabel={t('Profil')}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.profileEmoji}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* Hero Banner */}
        <View style={styles.heroBanner}>
          <View style={styles.heroContent}>
            <Text style={styles.heroLabel}>{awarenessMonth ? t('🎗️ Meme Kanseri Farkındalık Ayı') : t('🎗️ Kanser Farkındalığı')}</Text>
            <Text style={styles.heroTitle}>{t('Erken teşhis\nhayat kurtarır.')}</Text>
            <TouchableOpacity
              style={styles.heroButton}
              onPress={() => navigation.navigate('Education')}
            >
              <Text style={styles.heroButtonText}>{t('Daha Fazla Bilgi →')}</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.heroIllustration}>🌸</Text>
        </View>

        {/* Modules Grid */}
        <Text style={styles.sectionTitle}>{t('Modüller')}</Text>
        {[
          { screen: 'Cycle', icon: '🌙', title: t('Döngü Takibi'), subtitle: cycleSubtitle(cycle, t) },
          { screen: 'Triage', icon: '🩺', title: t('Hangi Bölüm?'), subtitle: t('Şikâyetini yaz, gideceğin bölümü öner') },
        ].map((c) => (
          <TouchableOpacity
            key={c.screen}
            style={[styles.cycleCard, shadows.card]}
            activeOpacity={0.82}
            onPress={() => navigation.navigate(c.screen)}
          >
            <Text style={styles.cycleIcon}>{c.icon}</Text>
            <View style={styles.emergencyTextBlock}>
              <Text style={styles.cycleTitle}>{c.title}</Text>
              <Text style={styles.moduleSubtitle}>{c.subtitle}</Text>
            </View>
            <Text style={styles.cycleArrow}>›</Text>
          </TouchableOpacity>
        ))}
        <View style={styles.grid}>
          {modules.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={[styles.moduleCard, { backgroundColor: m.bg }, shadows.card]}
              activeOpacity={0.82}
              onPress={() => navigation.navigate(m.tab)}
            >
              <Text style={styles.moduleIcon}>{m.icon}</Text>
              <Text style={[styles.moduleTitle, { color: m.color }]}>{t(m.title)}</Text>
              <Text style={styles.moduleSubtitle}>{t(m.subtitle)}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Tips */}
        <Text style={styles.sectionTitle}>{t('Günün İpuçları')}</Text>
        <View style={styles.tipsCard}>
          {quickTips.map((tip, i) => (
            <View key={i} style={[styles.tipRow, i < quickTips.length - 1 && styles.tipBorder]}>
              <Text style={styles.tipIcon}>{tip.icon}</Text>
              <Text style={styles.tipText}>{t(tip.text)}</Text>
            </View>
          ))}
        </View>

        {/* Hatlar */}
        {hotlines.map((h) => (
          <TouchableOpacity
            key={h.number}
            style={[styles.emergencyCard, !h.urgent && styles.hotlineCard]}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={t('{title}, {number} numarasını ara', { title: t(h.title), number: h.number })}
            onPress={() => call(h.number, t)}
          >
            <Text style={styles.emergencyIcon}>{h.icon}</Text>
            <View style={styles.emergencyTextBlock}>
              <Text style={[styles.emergencyTitle, !h.urgent && { color: colors.text }]}>{t(h.title)} · {h.number}</Text>
              <Text style={styles.emergencySubtitle}>{t(h.subtitle)}</Text>
            </View>
            <Text style={[styles.emergencyArrow, !h.urgent && { color: colors.textSecondary }]}>{t('Ara')}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  greeting: { ...typography.caption, color: colors.textSecondary, textTransform: 'uppercase' },
  tagline: { ...typography.h2, color: colors.text, marginTop: 2 },
  profileBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  profileEmoji: { fontSize: 20 },

  heroBanner: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
    ...shadows.strong,
  },
  heroContent: { flex: 1 },
  heroLabel: { fontSize: 11, color: 'rgba(255,255,255,0.8)', fontWeight: '700', letterSpacing: 1, marginBottom: 6 },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#fff', lineHeight: 28, marginBottom: 14 },
  heroButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: radius.full, alignSelf: 'flex-start',
  },
  heroButtonText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  heroIllustration: { fontSize: 64, marginLeft: spacing.md },

  sectionTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.sm, marginTop: spacing.xs },

  cycleCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm,
  },
  cycleIcon: { fontSize: 30 },
  cycleTitle: { ...typography.label, fontSize: 15, color: colors.primaryDark, marginBottom: 3 },
  cycleArrow: { fontSize: 24, color: colors.primary },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  moduleCard: {
    width: '47.5%', borderRadius: radius.lg, padding: spacing.md,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)',
  },
  moduleIcon: { fontSize: 30, marginBottom: spacing.sm },
  moduleTitle: { ...typography.label, fontSize: 15, marginBottom: 3 },
  moduleSubtitle: { ...typography.bodySmall, color: colors.textSecondary, lineHeight: 17 },

  tipsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    marginBottom: spacing.md, overflow: 'hidden',
    ...shadows.card,
  },
  tipRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.sm },
  tipBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  tipIcon: { fontSize: 22 },
  tipText: { ...typography.body, color: colors.text, flex: 1 },

  emergencyCard: {
    backgroundColor: '#FFF1F2',
    borderRadius: radius.lg,
    borderWidth: 1, borderColor: '#FECDD3',
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  hotlineCard: { backgroundColor: colors.surface, borderColor: colors.border },
  emergencyIcon: { fontSize: 28 },
  emergencyTextBlock: { flex: 1 },
  emergencyTitle: { ...typography.label, color: colors.error, fontSize: 15 },
  emergencySubtitle: { ...typography.bodySmall, color: colors.textSecondary },
  emergencyArrow: { fontSize: 15, color: colors.error, fontWeight: '700' },
});
