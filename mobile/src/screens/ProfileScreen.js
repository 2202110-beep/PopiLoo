import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

const MenuItem = ({ icon, label, onPress, danger }) => (
  <TouchableOpacity style={s.menuItem} onPress={onPress} activeOpacity={0.7}>
    <Text style={s.menuIcon}>{icon}</Text>
    <Text style={[s.menuLabel, danger && { color: colors.error }]}>{label}</Text>
    <Text style={s.menuArrow}>›</Text>
  </TouchableOpacity>
);

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Cerrar sesión', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: logout },
    ]);
  };

  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? '?';

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      {/* Avatar + nombre */}
      <View style={s.hero}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{initials}</Text>
        </View>
        <Text style={s.name}>{user?.full_name || 'Usuario LOO'}</Text>
        <Text style={s.email}>{user?.email}</Text>
      </View>

      {/* Stats */}
      <View style={s.statsRow}>
        {[
          { label: 'Usos totales', value: user?.customer_profile?.total_uses ?? '—' },
          { label: 'Total gastado', value: user?.customer_profile?.total_spent ? `$${parseFloat(user.customer_profile.total_spent).toFixed(0)}` : '$0' },
        ].map(stat => (
          <View key={stat.label} style={s.statBox}>
            <Text style={s.statValue}>{stat.value}</Text>
            <Text style={s.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Menú */}
      <View style={s.menu}>
        <MenuItem icon="💳" label="Mi billetera" onPress={() => navigation.navigate('Wallet')} />
        <MenuItem icon="📋" label="Historial de usos" onPress={() => navigation.navigate('History')} />
        <MenuItem icon="👤" label="Editar perfil" onPress={() => Alert.alert('Próximamente')} />
        <MenuItem icon="🔔" label="Notificaciones" onPress={() => Alert.alert('Próximamente')} />
        <MenuItem icon="🔒" label="Cambiar contraseña" onPress={() => Alert.alert('Próximamente')} />
        <MenuItem icon="⭐" label="Calificar la app" onPress={() => Alert.alert('¡Gracias!', 'Nos alegra que uses LOO.')} />
        <MenuItem icon="📞" label="Soporte" onPress={() => Alert.alert('Soporte', 'soporte@looapp.mx')} />
      </View>

      <TouchableOpacity style={s.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
        <Text style={s.logoutText}>🚪 Cerrar sesión</Text>
      </TouchableOpacity>

      <Text style={s.version}>LOO v1.0.0 · Hecho con ❤️ en México</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 40 },
  hero: { backgroundColor: colors.primary, padding: 32, alignItems: 'center', paddingBottom: 40 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: '800' },
  name: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 4 },
  email: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  statsRow: { flexDirection: 'row', margin: 16, gap: 12 },
  statBox: { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 4, textAlign: 'center' },
  menu: { backgroundColor: '#fff', marginHorizontal: 16, borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  menuIcon: { fontSize: 20, marginRight: 14 },
  menuLabel: { flex: 1, fontSize: 15, color: colors.text, fontWeight: '500' },
  menuArrow: { fontSize: 20, color: colors.textMuted },
  logoutBtn: { margin: 16, padding: 16, backgroundColor: '#fff', borderRadius: 14, alignItems: 'center', borderWidth: 1.5, borderColor: '#fca5a5' },
  logoutText: { color: colors.error, fontWeight: '700', fontSize: 15 },
  version: { textAlign: 'center', color: colors.textMuted, fontSize: 12, marginBottom: 8 },
});
