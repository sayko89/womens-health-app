// src/screens/ProfileScreen.js

import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Share, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppState } from '../state/AppState';
import { LANGUAGES, useI18n } from '../i18n';
import { colors, spacing, radius, shadows, typography } from '../theme';
import { confirm, notify } from '../utils/dialog';
import { todayISO } from '../utils/date';
import { CategoryChip, Divider, Notice } from '../components';
import { version } from '../../package.json';

export default function ProfileScreen() {
  const { t, lang } = useI18n();
  const { state, update, clearAll, saveFailed } = useAppState();
  const { settings } = state;
  const setSetting = (key) => (value) => update('settings', (s) => ({ ...s, [key]: value }));

  const exportData = async () => {
    const json = JSON.stringify({ exportedAt: todayISO(), ...state }, null, 2);
    try {
      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
        const link = Object.assign(document.createElement('a'), { href: url, download: 'saglik-verilerim.json' });
        link.click();
        URL.revokeObjectURL(url);
      } else {
        await Share.share({ title: t('Sağlık verilerim'), message: json });
      }
    } catch (e) {
      notify(t('Hata'), t('Veriler dışa aktarılamadı.'));
    }
  };

  const handleDelete = () =>
    confirm({
      title: t('⚠️ Tüm Verileri Sil'),
      message: t('Döngü kayıtları, belgeler, sorular ve zamanlayıcı geçmişi bu cihazdan kalıcı olarak silinecek. Bu işlem geri alınamaz.'),
      confirmLabel: t('Hepsini Sil'),
      cancelLabel: t('İptal'),
      onConfirm: clearAll,
    });

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarRing}>
            <Text style={styles.avatarEmoji}>👤</Text>
          </View>
          <Text style={styles.userName}>{t('Bu Cihaz')}</Text>
          <Text style={styles.userEmail}>{t('Üyelik yok, veriler telefonunda')}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { icon: '🧪', value: state.uploads.length, label: 'Belge' },
            { icon: '💬', value: state.questions.length, label: 'Soru' },
            { icon: '📚', value: state.readArticles.length, label: 'Makale Okundu' },
          ].map(s => (
            <View key={s.label} style={styles.statBox}>
              <Text style={styles.statIcon}>{s.icon}</Text>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{t(s.label)}</Text>
            </View>
          ))}
        </View>

        {saveFailed && <Notice icon="⚠️" style={{ marginBottom: spacing.md }}>{t('Son değişiklikler cihaza kaydedilemedi. Telefonunuzda boş yer olduğundan emin olun.')}</Notice>}

        {/* Dil: iki dilde de okunabilsin diye başlık çevrilmiyor */}
        <Text style={styles.sectionTitle}>🌐 Dil / Language</Text>
        <View style={styles.languages}>
          {LANGUAGES.map((l) => (
            <CategoryChip key={l.code} label={l.label} selected={lang === l.code} onPress={() => setSetting('lang')(l.code)} />
          ))}
        </View>

        {/* Settings */}
        <Text style={styles.sectionTitle}>{t('Bildirim Ayarları')}</Text>
        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>{t('🔔 Uzman Yanıtları')}</Text>
              <Text style={styles.settingDesc}>{t('Sunucu bağlandığında kullanılacak')}</Text>
            </View>
            <Switch
              value={settings.answers}
              onValueChange={setSetting('answers')}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={settings.answers ? colors.primary : '#f4f3f4'}
            />
          </View>
          <Divider />
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>{t('⏰ Zamanlayıcı Bildirimleri')}</Text>
              <Text style={styles.settingDesc}>{t('Süre dolunca telefon bildirimi')}</Text>
            </View>
            <Switch
              value={settings.reminders}
              onValueChange={setSetting('reminders')}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={settings.reminders ? colors.primary : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Veriler */}
        <Text style={styles.sectionTitle}>{t('Verilerim')}</Text>
        <View style={styles.settingsCard}>
          <TouchableOpacity style={styles.actionRow} onPress={exportData} activeOpacity={0.7}>
            <Text style={styles.actionIcon}>📤</Text>
            <View style={styles.settingInfo}>
              <Text style={styles.actionLabel}>{t('Verilerimi Dışa Aktar')}</Text>
              <Text style={styles.settingDesc}>{t('Tüm kayıtlar JSON olarak')}</Text>
            </View>
            <Text style={styles.actionArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerCard}>
          <Text style={styles.dangerTitle}>{t('⚠️ Verileri Sil')}</Text>
          <Text style={styles.dangerDesc}>{t('Bu cihazdaki tüm kayıtlarınızı kalıcı olarak kaldırır.')}</Text>
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteBtnText}>{t('Tüm Verilerimi Sil')}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>Women's Health App v{version}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },

  profileHeader: { alignItems: 'center', paddingVertical: spacing.lg },
  avatarRing: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.primary + '40', marginBottom: spacing.md,
  },
  avatarEmoji: { fontSize: 40 },
  userName: { ...typography.h2, color: colors.text },
  userEmail: { ...typography.body, color: colors.textSecondary, marginTop: 4 },

  statsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  statBox: {
    flex: 1, backgroundColor: colors.surface, borderRadius: radius.lg,
    padding: spacing.md, alignItems: 'center', borderWidth: 1, borderColor: colors.border,
    ...shadows.card,
  },
  statIcon: { fontSize: 22, marginBottom: 4 },
  statValue: { ...typography.h2, color: colors.primary, fontWeight: '800' },
  statLabel: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', marginTop: 2, textTransform: 'none', lineHeight: 15 },

  sectionTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.sm, marginTop: spacing.sm },

  languages: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },

  settingsCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, marginBottom: spacing.lg, ...shadows.card,
  },
  settingRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.md },
  settingInfo: { flex: 1 },
  settingLabel: { ...typography.label, color: colors.text },
  settingDesc: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },

  actionRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.sm },
  actionIcon: { fontSize: 20, width: 28 },
  actionLabel: { ...typography.label, color: colors.text, fontSize: 15 },
  actionArrow: { fontSize: 20, color: colors.textLight },

  dangerCard: {
    backgroundColor: '#FEF2F2', borderRadius: radius.lg,
    borderWidth: 1, borderColor: '#FECACA', padding: spacing.md, marginBottom: spacing.lg,
  },
  dangerTitle: { ...typography.label, color: colors.error, marginBottom: 6 },
  dangerDesc: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing.md },
  deleteBtn: { backgroundColor: colors.error, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  deleteBtnText: { color: '#fff', fontWeight: '700' },

  version: { ...typography.caption, color: colors.textLight, textAlign: 'center', marginTop: spacing.md, textTransform: 'none' },
});
