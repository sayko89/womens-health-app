// src/components/WebFrame.js
// Tarayıcı sürümü: üstte sabit uyarı, geniş ekranda telefon genişliğinde içerik. Telefonda etkisi yok.

import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '../i18n';
import { colors, spacing, typography } from '../theme';

export default function WebFrame({ children }) {
  const { t } = useI18n();
  if (Platform.OS !== 'web') return children;
  return (
    <View style={styles.page}>
      <View style={styles.banner} accessibilityRole="alert">
        <Text style={styles.text}>{t("Öğrenci projesi, tıbbi tavsiye değildir. Acil durumda 112'yi ara.")}</Text>
      </View>
      <View style={styles.app}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.primaryLight },
  banner: { backgroundColor: '#FEF3C7', paddingVertical: 6, paddingHorizontal: spacing.md },
  text: { ...typography.bodySmall, color: '#78350F', textAlign: 'center', fontWeight: '600' },
  app: { flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center', backgroundColor: colors.background },
});
