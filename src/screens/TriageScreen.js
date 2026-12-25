// src/screens/TriageScreen.js — şikâyet metninden bölüm önerisi

import React, { useRef, useState } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet, KeyboardAvoidingView, Keyboard, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useI18n } from '../i18n';
import { DEPARTMENTS, suggest } from '../triage';
import { call } from '../utils/call';
import { colors, spacing, radius, shadows, typography } from '../theme';
import { Button, Notice } from '../components';

export default function TriageScreen() {
  const { t, lang } = useI18n();
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const scroll = useRef(null);

  const handleChange = (value) => {
    setText(value);
    setResult(null); // eski öneri yeni metnin altında kalmasın
  };
  const handleSuggest = () => {
    Keyboard.dismiss();
    setResult(suggest(text));
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90} style={styles.safe}>
        <ScrollView ref={scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.intro}>{t('Şikâyetini birkaç kelimeyle yaz. Uygulama hangi bölüme gidebileceğini önersin.')}</Text>
          {lang !== 'tr' && (
            <Notice icon="🌐" style={styles.gap}>{t('Model yalnızca Türkçe biliyor. Lütfen Türkçe yaz.')}</Notice>
          )}
          <TextInput
            style={styles.input}
            placeholder={t('Örn: Adetim 10 gün gecikti, karnım ağrıyor')}
            placeholderTextColor={colors.textLight}
            multiline
            maxLength={1000}
            value={text}
            onChangeText={handleChange}
          />
          <Button title={t('Bölüm Öner')} onPress={handleSuggest} disabled={text.trim().length < 5} />

          {result && <Result result={result} t={t} />}

          <Notice style={styles.gapTop}>
            {t('Bu bir teşhis değil. Öneri, eski soru-cevaplardan öğrenen bir modelden geliyor ve yanılabilir. Şikâyetin kötüleşirse beklemeden doktora git.')}
          </Notice>
          <Notice icon="🔒" style={styles.gapTop}>{t('Yazdıkların kaydedilmez ve telefondan çıkmaz.')}</Notice>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Result({ result, t }) {
  if (result.kind === 'crisis' || result.kind === 'emergency') {
    const crisis = result.kind === 'crisis';
    return (
      <View style={[styles.card, styles.urgent]} accessibilityRole="alert">
        <Text style={[styles.title, { color: '#B91C1C' }]}>{crisis ? t('Yalnız değilsin') : t('Bu acil olabilir')}</Text>
        <Text style={styles.body}>
          {crisis
            ? t("Bunu yaşıyor olman çok zor. Şu an güvende değilsen 112'yi ara. Güvendiğin birine haber ver, yanında kalsın.")
            : t("Randevu bekleme. 112'yi ara ya da en yakın acil servise git.")}
        </Text>
        <Button title={t("112'yi Ara")} onPress={() => call('112', t)} style={styles.urgentButton} />
      </View>
    );
  }

  const [first, ...others] = result.departments;
  return (
    <View style={[styles.card, shadows.card]} accessibilityLiveRegion="polite">
      {first ? (
        <>
          <Text style={styles.label}>{t('ÖNERİLEN BÖLÜM')}</Text>
          <Text style={styles.title}>{t(DEPARTMENTS[first])}</Text>
          {others.length > 0 && (
            <Text style={styles.body}>
              {t('Şunlar da olabilir')}: {others.map((id) => t(DEPARTMENTS[id])).join(', ')}
            </Text>
          )}
        </>
      ) : (
        <>
          <Text style={styles.title}>{t('Emin değilim')}</Text>
          <Text style={styles.body}>{t('Bunun için bir bölüm öneremiyorum. Aile hekimin seni doğru yere yönlendirir.')}</Text>
        </>
      )}
      <Button title={t('182 ile Randevu Al')} variant="outline" onPress={() => call('182', t)} style={styles.gapTop} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  intro: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.md },
  gap: { marginBottom: spacing.md },
  gapTop: { marginTop: spacing.md },
  input: {
    ...typography.body, color: colors.text, backgroundColor: colors.surface, minHeight: 110, textAlignVertical: 'top',
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    padding: spacing.md, marginTop: spacing.md,
  },
  urgent: { backgroundColor: '#FEF2F2', borderColor: '#FCA5A5', borderWidth: 2 },
  urgentButton: { backgroundColor: '#DC2626', marginTop: spacing.md },
  label: { ...typography.caption, color: colors.textSecondary, marginBottom: 4 },
  title: { ...typography.h2, color: colors.primaryDark, marginBottom: 6 },
  body: { ...typography.body, color: colors.text },
});
