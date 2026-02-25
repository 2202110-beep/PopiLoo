import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useState } from "react";
import { colors } from "../theme/colors";
import { register } from "../api/auth";

export default function RegisterScreen({ navigation }) {
  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    password: "",
    confirmar: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  const validate = () => {
    if (!form.nombre.trim()) return "El nombre es requerido.";
    if (!form.correo.includes("@")) return "Correo inválido.";
    if (form.telefono.length < 8) return "Teléfono inválido.";
    if (form.password.length < 8) return "Contraseña mínimo 8 caracteres.";
    if (form.password !== form.confirmar) return "Las contraseñas no coinciden.";
    return null;
  };

  const submit = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError("");
    setLoading(true);
    try {
      const parts = form.nombre.trim().split(' ');
      await register({
        first_name: parts[0],
        last_name: parts.slice(1).join(' ') || parts[0],
        email: form.correo,
        phone: form.telefono,
        password: form.password,
        confirm_password: form.confirmar,
      });
      alert("¡Cuenta creada! Ahora puedes iniciar sesión.");
      navigation.goBack();
    } catch (e) {
      const msg = e.response?.data?.detail || e.response?.data?.email?.[0] || e.message;
      setError(msg || "Error al crear la cuenta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={s.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.card}>
          <Text style={s.subtitle}>Completa tus datos para registrarte</Text>

          {!!error && (
            <View style={s.errorBox}>
              <Text style={s.errorText}>{error}</Text>
            </View>
          )}

          <Field label="Nombre completo" value={form.nombre} onChange={handle("nombre")} placeholder="Juan Pérez" />
          <Field label="Correo electrónico" value={form.correo} onChange={handle("correo")} placeholder="tucorreo@ejemplo.com" keyboardType="email-address" autoCapitalize="none" />
          <Field label="Teléfono" value={form.telefono} onChange={handle("telefono")} placeholder="+52 33 1234 5678" keyboardType="phone-pad" />

          <View style={s.divider} />

          <Field label="Contraseña" value={form.password} onChange={handle("password")} placeholder="Mínimo 8 caracteres" secure />
          <Field label="Confirmar contraseña" value={form.confirmar} onChange={handle("confirmar")} placeholder="Repite tu contraseña" secure />

          <TouchableOpacity style={s.btn} onPress={submit} disabled={loading} activeOpacity={0.85}>
            {loading
              ? <ActivityIndicator color={colors.white} />
              : <Text style={s.btnText}>Crear cuenta</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()} style={s.linkRow}>
            <Text style={s.linkText}>
              ¿Ya tienes cuenta? <Text style={s.link}>Inicia sesión</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, value, onChange, placeholder, keyboardType = "default", autoCapitalize = "words", secure = false }) {
  return (
    <>
      <Text style={s.label}>{label}</Text>
      <TextInput
        style={s.input}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        secureTextEntry={secure}
        autoCorrect={false}
      />
    </>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, padding: 20, paddingTop: 12 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 16 },
  errorBox: {
    backgroundColor: colors.errorBg,
    borderColor: colors.errorBorder,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  errorText: { color: colors.error, fontSize: 13 },
  label: { fontSize: 13, fontWeight: "600", color: "#444", marginBottom: 4, marginTop: 14 },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: "#fafafa",
  },
  divider: { height: 1, backgroundColor: "#eee", marginVertical: 8 },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    marginTop: 20,
  },
  btnText: { color: colors.white, fontWeight: "700", fontSize: 16 },
  linkRow: { marginTop: 16, alignItems: "center" },
  linkText: { fontSize: 14, color: colors.textSecondary },
  link: { color: colors.primary, fontWeight: "700" },
});
