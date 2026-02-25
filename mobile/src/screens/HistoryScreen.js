import { View, Text, TouchableOpacity, StyleSheet, FlatList, Modal, TextInput, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { colors } from '../theme/colors';
import { getHistory } from '../api/payments';
import { getBathroomHistory, submitReview } from '../api/bathrooms';

const Stars = ({ rating, onSelect }) => (
  <View style={{ flexDirection: 'row', gap: 4 }}>
    {[1, 2, 3, 4, 5].map(i => (
      <TouchableOpacity key={i} onPress={() => onSelect?.(i)} disabled={!onSelect}>
        <Text style={{ fontSize: onSelect ? 32 : 16, color: i <= rating ? '#f59e0b' : '#e2e8f0' }}>★</Text>
      </TouchableOpacity>
    ))}
  </View>
);

export default function HistoryScreen() {
  const [tab, setTab] = useState('uses');
  const [uses, setUses] = useState([]);
  const [recharges, setRecharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(null); // { useId, bathroomId, bathroomName }
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      getBathroomHistory?.().catch(() => []),
      getHistory().catch(() => []),
    ]).then(([u, t]) => {
      setUses(Array.isArray(u) ? u : []);
      setRecharges((Array.isArray(t) ? t : []).filter(x => x.transaction_type === 'recharge'));
    }).finally(() => setLoading(false));
  }, []);

  const submitRev = async () => {
    if (reviewRating === 0) { Alert.alert('Selecciona una calificación'); return; }
    setSubmitting(true);
    try {
      await submitReview(reviewModal.bathroomId, { rating: reviewRating, comment: reviewComment, use_id: reviewModal.useId });
      Alert.alert('¡Gracias!', 'Tu reseña fue enviada.');
      setReviewModal(null);
      setReviewRating(0);
      setReviewComment('');
    } catch { Alert.alert('Error', 'No se pudo enviar la reseña.'); }
    finally { setSubmitting(false); }
  };

  const renderUse = ({ item }) => (
    <View style={s.card}>
      <View style={s.cardRow}>
        <View style={s.cardIcon}><Text style={{ fontSize: 24 }}>🚽</Text></View>
        <View style={s.cardInfo}>
          <Text style={s.cardTitle}>{item.bathroom || 'Baño LOO'}</Text>
          <Text style={s.cardSub}>{item.business || ''}</Text>
          <Text style={s.cardDate}>{item.used_at ? new Date(item.used_at).toLocaleString('es-MX') : ''}</Text>
        </View>
        <View style={s.cardRight}>
          <Text style={s.cardAmount}>-${item.amount_paid?.toFixed(2)}</Text>
          {item.review ? (
            <Stars rating={item.review.rating} />
          ) : (
            <TouchableOpacity style={s.rateBtn}
              onPress={() => setReviewModal({ useId: item.id, bathroomId: item.bathroom_id, bathroomName: item.bathroom })}>
              <Text style={s.rateBtnText}>Calificar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  const renderRecharge = ({ item }) => (
    <View style={s.card}>
      <View style={s.cardRow}>
        <View style={[s.cardIcon, { backgroundColor: '#f0fdf4' }]}><Text style={{ fontSize: 24 }}>💰</Text></View>
        <View style={s.cardInfo}>
          <Text style={s.cardTitle}>Recarga de saldo</Text>
          <Text style={s.cardSub}>{item.payment_method || 'Método de pago'}</Text>
          <Text style={s.cardDate}>{new Date(item.created_at).toLocaleString('es-MX')}</Text>
        </View>
        <Text style={[s.cardAmount, { color: colors.success }]}>+${Math.abs(item.amount)?.toFixed(2)}</Text>
      </View>
    </View>
  );

  return (
    <View style={s.screen}>
      {/* Tabs */}
      <View style={s.tabs}>
        {[{ key: 'uses', label: '🚽 Usos' }, { key: 'recharges', label: '💰 Recargas' }].map(t => (
          <TouchableOpacity key={t.key} style={[s.tab, tab === t.key && s.tabActive]} onPress={() => setTab(t.key)}>
            <Text style={[s.tabText, tab === t.key && s.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={tab === 'uses' ? uses : recharges}
        renderItem={tab === 'uses' ? renderUse : renderRecharge}
        keyExtractor={(item, i) => item.id?.toString() || i.toString()}
        contentContainerStyle={s.list}
        ListEmptyComponent={<Text style={s.empty}>No hay registros aún.</Text>}
      />

      {/* Modal reseña */}
      <Modal visible={!!reviewModal} transparent animationType="slide" onRequestClose={() => setReviewModal(null)}>
        <View style={s.modalOverlay}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Califica tu visita</Text>
            <Text style={s.modalSub}>{reviewModal?.bathroomName}</Text>
            <Stars rating={reviewRating} onSelect={setReviewRating} />
            <TextInput
              style={s.commentInput}
              placeholder="¿Algo que comentar? (opcional)"
              multiline
              value={reviewComment}
              onChangeText={setReviewComment}
            />
            <View style={s.modalBtns}>
              <TouchableOpacity style={s.cancelBtn} onPress={() => setReviewModal(null)}>
                <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.submitBtn, submitting && { opacity: 0.6 }]} onPress={submitRev} disabled={submitting}>
                <Text style={s.submitBtnText}>{submitting ? 'Enviando...' : 'Enviar reseña'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  tabs: { flexDirection: 'row', backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 8, gap: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, padding: 10, borderRadius: 10, alignItems: 'center', backgroundColor: colors.background },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontWeight: '600', color: colors.textSecondary, fontSize: 14 },
  tabTextActive: { color: '#fff' },
  list: { padding: 16, gap: 10, paddingBottom: 40 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardIcon: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#f0f4ff', alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1 },
  cardTitle: { fontWeight: '700', fontSize: 14, color: colors.text },
  cardSub: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  cardDate: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  cardRight: { alignItems: 'flex-end', gap: 4 },
  cardAmount: { fontWeight: '700', fontSize: 15, color: colors.error },
  rateBtn: { backgroundColor: colors.primary + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  rateBtnText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  empty: { textAlign: 'center', color: colors.textMuted, marginTop: 60 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 28, gap: 16 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: colors.primary },
  modalSub: { color: colors.textSecondary, marginTop: -8 },
  commentInput: { borderWidth: 1.5, borderColor: colors.border, borderRadius: 10, padding: 12, minHeight: 80, textAlignVertical: 'top', fontSize: 14 },
  modalBtns: { flexDirection: 'row', gap: 10 },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  submitBtn: { flex: 2, padding: 14, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
