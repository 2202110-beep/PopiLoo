import { View, Text, TouchableOpacity, StyleSheet, ScrollView, FlatList, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { colors } from '../theme/colors';
import { getWallet, getHistory, rechargeWallet } from '../api/payments';

const AMOUNTS = [50, 100, 200, 500];

export default function WalletScreen() {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [method, setMethod] = useState('card');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const [w, t] = await Promise.all([getWallet(), getHistory()]);
      setWallet(w);
      setTransactions(t);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { load(); }, []);

  const handleRecharge = async () => {
    if (!selected) { Alert.alert('Selecciona un monto'); return; }
    setLoading(true);
    try {
      const res = await rechargeWallet({ amount: selected, payment_method: method });
      Alert.alert('¡Listo!', `Se acreditaron $${selected} a tu billetera.\nNuevo saldo: $${res.new_balance?.toFixed(2)}`);
      load();
    } catch { Alert.alert('Error', 'No se pudo procesar la recarga.'); }
    finally { setLoading(false); }
  };

  const txIcon = (type) => type === 'recharge' ? '⬆️' : type === 'payment' ? '⬇️' : '↩️';
  const txColor = (amount) => amount > 0 ? colors.success : colors.error;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      {/* Balance */}
      <View style={s.balanceCard}>
        <Text style={s.balanceLabel}>Saldo disponible</Text>
        <Text style={s.balanceAmount}>
          ${wallet?.balance?.toFixed(2) ?? '0.00'}
          <Text style={s.balanceCurrency}> MXN</Text>
        </Text>
        <View style={s.balanceStats}>
          <Text style={s.balanceStat}>Total recargado: ${wallet?.total_recharged?.toFixed(2) ?? '0.00'}</Text>
          <Text style={s.balanceStat}>Total gastado: ${wallet?.total_spent?.toFixed(2) ?? '0.00'}</Text>
        </View>
      </View>

      {/* Monto */}
      <Text style={s.sectionTitle}>Agregar saldo</Text>
      <View style={s.amountsGrid}>
        {AMOUNTS.map(a => (
          <TouchableOpacity key={a} style={[s.amountBtn, selected === a && s.amountBtnSel]}
            onPress={() => setSelected(a)} activeOpacity={0.8}>
            <Text style={[s.amountText, selected === a && s.amountTextSel]}>${a}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Método de pago */}
      <Text style={s.sectionTitle}>Método de pago</Text>
      <View style={s.methods}>
        {[{ key: 'card', label: '💳 Tarjeta' }, { key: 'oxxo', label: '🏪 OXXO Pay' }, { key: 'spei', label: '🏦 SPEI' }].map(m => (
          <TouchableOpacity key={m.key} style={[s.methodBtn, method === m.key && s.methodBtnSel]}
            onPress={() => setMethod(m.key)} activeOpacity={0.8}>
            <Text style={[s.methodText, method === m.key && s.methodTextSel]}>{m.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[s.rechargeBtn, (!selected || loading) && s.rechargeBtnDisabled]}
        onPress={handleRecharge} disabled={!selected || loading} activeOpacity={0.85}>
        <Text style={s.rechargeBtnText}>{loading ? 'Procesando...' : `Recargar${selected ? ` $${selected}` : ''}`}</Text>
      </TouchableOpacity>

      {/* Historial */}
      <Text style={s.sectionTitle}>Historial</Text>
      {transactions.length === 0 ? (
        <Text style={s.empty}>No tienes movimientos aún.</Text>
      ) : transactions.slice(0, 20).map((t, i) => (
        <View key={t.id || i} style={s.txRow}>
          <Text style={s.txIcon}>{txIcon(t.transaction_type)}</Text>
          <View style={s.txInfo}>
            <Text style={s.txDesc}>{t.description || t.transaction_type}</Text>
            <Text style={s.txDate}>{new Date(t.created_at).toLocaleString('es-MX')}</Text>
          </View>
          <Text style={[s.txAmount, { color: txColor(t.amount) }]}>
            {t.amount > 0 ? '+' : ''}${Math.abs(t.amount)?.toFixed(2)}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  balanceCard: { backgroundColor: colors.primary, borderRadius: 20, padding: 24, marginBottom: 24 },
  balanceLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 4 },
  balanceAmount: { color: '#fff', fontSize: 36, fontWeight: '800' },
  balanceCurrency: { fontSize: 16, fontWeight: '400', color: 'rgba(255,255,255,0.7)' },
  balanceStats: { marginTop: 12, flexDirection: 'row', gap: 16, flexWrap: 'wrap' },
  balanceStat: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.primary, marginBottom: 10 },
  amountsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  amountBtn: { flex: 1, minWidth: '40%', padding: 16, borderRadius: 12, borderWidth: 2, borderColor: colors.border, backgroundColor: '#fff', alignItems: 'center' },
  amountBtnSel: { borderColor: colors.primary, backgroundColor: colors.primary },
  amountText: { fontSize: 20, fontWeight: '700', color: colors.textSecondary },
  amountTextSel: { color: '#fff' },
  methods: { flexDirection: 'row', gap: 8, marginBottom: 20, flexWrap: 'wrap' },
  methodBtn: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border, backgroundColor: '#fff', alignItems: 'center' },
  methodBtnSel: { borderColor: colors.primary, backgroundColor: colors.primary + '15' },
  methodText: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  methodTextSel: { color: colors.primary },
  rechargeBtn: { backgroundColor: colors.primary, borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: 24 },
  rechargeBtnDisabled: { opacity: 0.5 },
  rechargeBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  empty: { textAlign: 'center', color: colors.textMuted, marginVertical: 16 },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  txIcon: { fontSize: 20 },
  txInfo: { flex: 1 },
  txDesc: { fontSize: 14, fontWeight: '600', color: colors.text },
  txDate: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  txAmount: { fontSize: 15, fontWeight: '700' },
});
