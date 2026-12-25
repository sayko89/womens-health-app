// src/screens/UploadScreen.js

import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useI18n } from '../i18n';
import { colors, spacing, radius, shadows, typography } from '../theme';
import { useAppState } from '../state/AppState';
import { todayISO } from '../utils/date';
import { fileType, formatSize } from '../utils/format';
import { confirm, notify } from '../utils/dialog';
import { StatusBadge, EmptyState, Notice } from '../components';

export default function UploadScreen() {
  const { t, date } = useI18n();
  const { state, update } = useAppState();
  const { uploads } = state;
  const [progress, setProgress] = useState(null); // null: ekleme yok
  const interval = useRef(null);
  const uploading = progress !== null;

  useEffect(() => () => clearInterval(interval.current), []);

  // Seçiciyi açar; izin ve hata durumlarını tek yerde ele alır.
  const pick = async (open, permission) => {
    try {
      if (permission && !(await permission()).granted) {
        notify(t('İzin Gerekli'), t('Bu özelliği kullanmak için telefon ayarlarından izin verin.'));
        return;
      }
      const result = await open();
      if (!result.canceled && result.assets?.length) addFile(result.assets[0]);
    } catch (e) {
      notify(t('Hata'), t('Dosya seçilirken bir sorun oluştu.'));
    }
  };

  const pickFromCamera = () =>
    pick(() => ImagePicker.launchCameraAsync({ quality: 0.8 }), ImagePicker.requestCameraPermissionsAsync);
  const pickFromGallery = () =>
    pick(() => ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 }));
  const pickDocument = () =>
    pick(() => DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'] }));

  // Sunucu yok: ilerleme çubuğu taklit, listeye dosyanın adı, türü ve gerçek boyutu yazılıyor.
  const addFile = (asset) => {
    const date = todayISO();
    const name = asset.name || asset.fileName || `Foto_${date}.jpg`;
    let pct = 0;
    setProgress(0);
    interval.current = setInterval(() => {
      pct += 20;
      setProgress(pct);
      if (pct < 100) return;
      clearInterval(interval.current);
      setProgress(null);
      update('uploads', (list) => [{
        id: `u${Date.now()}`,
        name,
        type: fileType(name, asset.mimeType),
        size: formatSize(asset.size ?? asset.fileSize),
        date,
        status: 'uploaded',
      }, ...list]);
    }, 120);
  };

  const deleteUpload = (item) =>
    confirm({
      title: t('Belgeyi Sil'),
      message: t('"{name}" listeden silinsin mi?', { name: item.name }),
      confirmLabel: t('Sil'),
      cancelLabel: t('İptal'),
      onConfirm: () => update('uploads', (list) => list.filter((u) => u.id !== item.id)),
    });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('🧪 Test Yükle')}</Text>
          <Text style={styles.headerSub}>{t('Lab sonuçlarınızı tek listede toplayın')}</Text>
        </View>

        {/* Upload Buttons */}
        <View style={styles.uploadSection}>
          <Text style={styles.sectionTitle}>{t('Belge Ekle')}</Text>
          <View style={styles.uploadButtons}>
            {[
              { icon: '📷', label: 'Kamera', onPress: pickFromCamera },
              { icon: '🖼️', label: 'Galeri', onPress: pickFromGallery },
              { icon: '📄', label: 'PDF / Dosya', onPress: pickDocument },
            ].map(btn => (
              <TouchableOpacity
                key={btn.label}
                style={styles.uploadBtn}
                onPress={btn.onPress}
                disabled={uploading}
                activeOpacity={0.8}
              >
                <Text style={styles.uploadBtnIcon}>{btn.icon}</Text>
                <Text style={styles.uploadBtnLabel}>{t(btn.label)}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Progress Bar */}
          {uploading && (
            <View style={styles.progressContainer}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>{t('Ekleniyor...')}</Text>
                <Text style={styles.progressPct}>{progress}%</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressBar, { width: `${progress}%` }]} />
              </View>
            </View>
          )}
        </View>

        <Notice style={styles.notice}>
          {t('Demo: belgenin içeriği hiçbir yere yüklenmez, yalnızca adı ve boyutu bu cihazda listelenir.')}
        </Notice>

        {/* Upload History */}
        <Text style={[styles.sectionTitle, { paddingHorizontal: spacing.md }]}>
          {t('Belgeler ({n})', { n: uploads.length })}
        </Text>
        <FlatList
          data={uploads}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState icon="📁" title={t('Henüz Belge Yok')} subtitle={t('Yukarıdan ilk belgenizi ekleyin.')} />
          }
          renderItem={({ item }) => (
            <View style={[styles.uploadCard, shadows.card]}>
              <View style={styles.fileIcon}>
                <Text style={styles.fileIconText}>{item.type === 'pdf' ? '📄' : '🖼️'}</Text>
              </View>
              <View style={styles.fileInfo}>
                <Text style={styles.fileName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.fileMeta}>{t(item.size)} · {date(item.date)}</Text>
                <StatusBadge status={item.status} />
              </View>
              <TouchableOpacity onPress={() => deleteUpload(item)} accessibilityLabel={t('{name} belgesini sil', { name: item.name })} style={styles.deleteBtn}>
                <Text style={styles.deleteBtnText}>🗑️</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },
  header: { padding: spacing.md, paddingBottom: spacing.sm },
  headerTitle: { ...typography.h2, color: colors.text },
  headerSub: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },

  uploadSection: { backgroundColor: colors.surface, margin: spacing.md, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border, ...shadows.card },
  sectionTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.sm },
  uploadButtons: { flexDirection: 'row', gap: spacing.sm },
  uploadBtn: {
    flex: 1, backgroundColor: colors.primaryLight,
    borderRadius: radius.md, padding: spacing.md,
    alignItems: 'center', borderWidth: 1.5, borderColor: colors.primary + '40',
  },
  uploadBtnIcon: { fontSize: 28, marginBottom: 6 },
  uploadBtnLabel: { ...typography.caption, color: colors.primary, textTransform: 'none', textAlign: 'center' },

  progressContainer: { marginTop: spacing.md },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  progressLabel: { ...typography.bodySmall, color: colors.textSecondary },
  progressPct: { ...typography.label, color: colors.primary },
  progressTrack: { height: 8, backgroundColor: colors.primaryLight, borderRadius: 4, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: colors.primary, borderRadius: 4 },

  notice: { marginHorizontal: spacing.md, marginBottom: spacing.md },

  list: { padding: spacing.md, paddingTop: 0, paddingBottom: spacing.xxl },
  uploadCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: radius.lg,
    padding: spacing.md, marginBottom: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  fileIcon: { width: 48, height: 48, backgroundColor: colors.primaryLight, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  fileIconText: { fontSize: 24 },
  fileInfo: { flex: 1, gap: 4 },
  fileName: { ...typography.label, color: colors.text },
  fileMeta: { ...typography.bodySmall, color: colors.textSecondary },
  deleteBtn: { padding: spacing.xs },
  deleteBtnText: { fontSize: 20 },
});
