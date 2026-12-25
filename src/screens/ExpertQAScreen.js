// src/screens/ExpertQAScreen.js

import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { categories } from '../data/mockData';
import { useAppState } from '../state/AppState';
import { todayISO } from '../utils/date';
import { useI18n } from '../i18n';
import { colors, spacing, radius, shadows, typography } from '../theme';
import { StatusBadge, Button, EmptyState, CategoryChip, Divider, Sheet } from '../components';

export default function ExpertQAScreen() {
  const { t } = useI18n();
  const { state, update } = useAppState();
  const { questions } = state;
  const [showModal, setShowModal] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');

  const filtered = activeFilter === 'all'
    ? questions
    : questions.filter(q => q.status === activeFilter);

  const handleAskSuccess = (newQ) => {
    update('questions', prev => [newQ, ...prev]);
    setActiveFilter('all');
    setShowModal(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>{t('💬 Uzman Sor')}</Text>
            <Text style={styles.headerSub}>{t('Demo: sorular doktora iletilmez, cihazında kalır')}</Text>
          </View>
          <TouchableOpacity style={styles.askBtn} onPress={() => setShowModal(true)}>
            <Text style={styles.askBtnText}>{t('+ Sor')}</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Pills */}
        <ScrollView horizontal style={styles.filterScroll} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {[['all', 'Tümü'], ['pending', 'Bekleyen'], ['answered', 'Yanıtlananlar']].map(([val, label]) => (
            <CategoryChip
              key={val}
              label={t(label)}
              selected={activeFilter === val}
              onPress={() => setActiveFilter(val)}
            />
          ))}
        </ScrollView>

        {/* Stats row */}
        <View style={styles.statsRow}>
          {[
            { label: 'Toplam', value: questions.length, color: colors.text },
            { label: 'Yanıtlandı', value: questions.filter(q => q.status === 'answered').length, color: colors.success },
            { label: 'Bekliyor', value: questions.filter(q => q.status === 'pending').length, color: colors.warning },
          ].map(s => (
            <View key={s.label} style={styles.statItem}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{t(s.label)}</Text>
            </View>
          ))}
        </View>

        {/* Question List */}
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
          {filtered.length === 0
            ? <EmptyState
                icon="💭"
                title={questions.length ? t('Bu Filtrede Soru Yok') : t('Henüz Soru Yok')}
                subtitle={t('Aklınıza takılanı yazıp takip edebilirsiniz.')}
                action={t('Soru Sor')}
                onAction={() => setShowModal(true)}
              />
            : filtered.map(q => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  onPress={() => setSelectedQuestion(q)}
                />
              ))
          }
        </ScrollView>
      </View>

      {/* Ask Modal */}
      <Sheet visible={showModal} onClose={() => setShowModal(false)}>
        <AskModal onClose={() => setShowModal(false)} onSuccess={handleAskSuccess} />
      </Sheet>

      {/* Detail Modal */}
      <Sheet visible={!!selectedQuestion} onClose={() => setSelectedQuestion(null)}>
        {selectedQuestion && (
          <QuestionDetail
            question={selectedQuestion}
            onClose={() => setSelectedQuestion(null)}
          />
        )}
      </Sheet>
    </SafeAreaView>
  );
}

function QuestionCard({ question, onPress }) {
  const { t, date } = useI18n();
  return (
    <TouchableOpacity
      style={[styles.questionCard, shadows.card]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.qTop}>
        <View style={styles.catBadge}>
          <Text style={styles.catText}>{t(question.category)}</Text>
        </View>
        <StatusBadge status={question.status} />
      </View>
      <Text style={styles.questionText} numberOfLines={2}>{t(question.question)}</Text>
      <View style={styles.qMeta}>
        <Text style={styles.qDate}>📅 {date(question.date)}</Text>
        {question.status === 'answered' && (
          <Text style={styles.expertName}>👩‍⚕️ {question.expertName}</Text>
        )}
      </View>
      {question.answer && (
        <View style={styles.answerPreview}>
          <Text style={styles.answerPreviewText} numberOfLines={2}>
            💡 {t(question.answer)}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

function QuestionDetail({ question, onClose }) {
  const { t, date } = useI18n();
  return (
    <View style={styles.detailSafe}>
      <View style={styles.detailHeader}>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.backBtn}>{t('← Geri')}</Text>
        </TouchableOpacity>
        <StatusBadge status={question.status} />
      </View>
      <ScrollView style={styles.detailScroll}>
        <View style={styles.detailSection}>
          <Text style={styles.detailLabel}>{t('KATEGORİ')}</Text>
          <Text style={styles.detailCategory}>{t(question.category)}</Text>
        </View>
        <Divider />
        <View style={styles.detailSection}>
          <Text style={styles.detailLabel}>{t('SORU')}</Text>
          <Text style={styles.detailQuestion}>{t(question.question)}</Text>
          <Text style={styles.qDate}>📅 {date(question.date)}</Text>
        </View>
        {question.answer ? (
          <>
            <Divider />
            <View style={[styles.detailSection, styles.answerSection]}>
              <Text style={[styles.detailLabel, { color: colors.success }]}>{t('ÖRNEK YANIT')}</Text>
              <View style={styles.expertInfo}>
                <Text style={styles.expertEmoji}>👩‍⚕️</Text>
                <View>
                  <Text style={styles.expertNameLarge}>{question.expertName}</Text>
                  <Text style={styles.expertTitle}>{t(question.expertTitle)}</Text>
                </View>
              </View>
              <Text style={styles.answerText}>{t(question.answer)}</Text>
            </View>
          </>
        ) : (
          <View style={styles.pendingInfo}>
            <Text style={styles.pendingIcon}>⏳</Text>
            <Text style={styles.pendingText}>{t('Sorunuz kaydedildi. Bu demo sürümde bir doktora iletilmiyor; yanıta ihtiyacınız varsa aile hekiminize danışın.')}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function AskModal({ onClose, onSuccess }) {
  const { t } = useI18n();
  const [question, setQuestion] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const timeout = useRef(null);
  useEffect(() => () => clearTimeout(timeout.current), []);

  const validate = () => {
    const e = {};
    if (question.trim().length < 20) e.question = 'Sorunuz en az 20 karakter olmalıdır.';
    if (!selectedCategory) e.category = 'Lütfen bir kategori seçin.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setLoading(true);
    // Sunucu olmadığı için gönderme süresi taklit ediliyor
    timeout.current = setTimeout(() => {
      const newQuestion = {
        id: `q${Date.now()}`,
        question: question.trim(),
        category: selectedCategory,
        status: 'pending',
        date: todayISO(),
        answer: null,
        expertName: null,
        expertTitle: null,
      };
      setLoading(false);
      onSuccess(newQuestion);
    }, 1500);
  };

  return (
    <View style={styles.modalSafe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{t('Soru Sor')}</Text>
          <TouchableOpacity onPress={onClose} accessibilityLabel={t('Kapat')}>
            <Text style={styles.modalClose}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
          {/* Category */}
          <Text style={styles.inputLabel}>{t('Kategori *')}</Text>
          <View style={styles.categoryGrid}>
            {categories.map(cat => (
              <CategoryChip
                key={cat}
                label={t(cat)}
                selected={selectedCategory === cat}
                onPress={() => setSelectedCategory(cat)}
              />
            ))}
          </View>
          {errors.category && <Text style={styles.errorText}>{t(errors.category)}</Text>}

          {/* Question Input */}
          <Text style={styles.inputLabel}>{t('Sorunuz *')}</Text>
          <TextInput
            style={[styles.textArea, errors.question && styles.inputError]}
            placeholder={t('Sorunuzu buraya yazın... (min. 20 karakter)')}
            placeholderTextColor={colors.textLight}
            multiline
            numberOfLines={5}
            value={question}
            onChangeText={setQuestion}
            maxLength={1000}
          />
          <Text style={styles.charCount}>{question.length}/1000</Text>
          {errors.question && <Text style={styles.errorText}>{t(errors.question)}</Text>}

          {/* Info box */}
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              {t('ℹ️ Bu bir demo: sorunuz yalnızca bu cihaza kaydedilir, bir doktora gitmez. Acil durumda 112\'yi arayın.')}
            </Text>
          </View>

          <Button title={t('Soru Gönder')} onPress={handleSubmit} loading={loading} style={{ margin: spacing.md }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, paddingBottom: spacing.sm },
  headerTitle: { ...typography.h2, color: colors.text },
  headerSub: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },
  askBtn: { backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 10, borderRadius: radius.full },
  askBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  filterScroll: { flexGrow: 0, flexShrink: 0 },
  filters: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm, gap: spacing.xs },

  statsRow: { flexDirection: 'row', marginHorizontal: spacing.md, marginBottom: spacing.md, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, ...shadows.card, borderWidth: 1, borderColor: colors.border },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { ...typography.h2, fontWeight: '800' },
  statLabel: { ...typography.caption, color: colors.textSecondary, marginTop: 2, textTransform: 'none' },

  list: { padding: spacing.md, paddingTop: 0, paddingBottom: spacing.xxl },
  questionCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border },
  qTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  catBadge: { backgroundColor: colors.primaryLight, paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.full },
  catText: { color: colors.primary, fontSize: 10, fontWeight: '700' },
  questionText: { ...typography.label, color: colors.text, fontSize: 15, marginBottom: spacing.sm, lineHeight: 22 },
  qMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  qDate: { ...typography.bodySmall, color: colors.textLight },
  expertName: { ...typography.bodySmall, color: colors.success },
  answerPreview: { backgroundColor: '#F0FDF4', borderRadius: radius.sm, padding: spacing.sm, marginTop: spacing.sm },
  answerPreviewText: { ...typography.bodySmall, color: '#166534', lineHeight: 18 },

  // Detail
  detailSafe: { flex: 1, backgroundColor: colors.background },
  detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  backBtn: { ...typography.label, color: colors.primary, fontSize: 15 },
  detailScroll: { padding: spacing.md },
  detailSection: { paddingVertical: spacing.md },
  detailLabel: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.xs },
  detailCategory: { ...typography.label, color: colors.primary },
  detailQuestion: { ...typography.h3, color: colors.text, marginBottom: spacing.xs, lineHeight: 26 },
  answerSection: { backgroundColor: '#F0FDF4', borderRadius: radius.md, padding: spacing.md },
  expertInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  expertEmoji: { fontSize: 32 },
  expertNameLarge: { ...typography.label, color: colors.success },
  expertTitle: { ...typography.bodySmall, color: colors.textSecondary },
  answerText: { ...typography.body, color: '#166534', lineHeight: 24 },
  pendingInfo: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, backgroundColor: '#FFF7ED', borderRadius: radius.md, margin: spacing.md, alignItems: 'flex-start' },
  pendingIcon: { fontSize: 24 },
  pendingText: { ...typography.body, color: '#92400E', flex: 1, lineHeight: 22 },

  // Modal
  modalSafe: { flex: 1, backgroundColor: colors.background },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  modalTitle: { ...typography.h3, color: colors.text },
  modalClose: { fontSize: 20, color: colors.textSecondary, padding: 4 },
  modalBody: { padding: spacing.md },
  inputLabel: { ...typography.label, color: colors.text, marginBottom: spacing.sm, marginTop: spacing.md },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.xs },
  textArea: {
    backgroundColor: colors.surface,
    borderWidth: 1.5, borderColor: colors.border,
    borderRadius: radius.md, padding: spacing.md,
    ...typography.body, color: colors.text,
    minHeight: 120, textAlignVertical: 'top',
  },
  inputError: { borderColor: colors.error },
  charCount: { ...typography.caption, color: colors.textLight, textAlign: 'right', marginTop: 4, textTransform: 'none' },
  errorText: { ...typography.bodySmall, color: colors.error, marginTop: 4 },
  infoBox: { backgroundColor: '#EFF6FF', borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md, borderLeftWidth: 3, borderLeftColor: colors.info },
  infoText: { ...typography.bodySmall, color: '#1E40AF', lineHeight: 19 },
});
