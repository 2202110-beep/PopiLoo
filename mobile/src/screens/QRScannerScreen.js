import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  Modal,
  Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { scanQR } from '../api/bathrooms';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SCAN_BOX = 240;
const CORNER = 22;

function SuccessModal({ visible, result, onClose, onReview }) {
  if (!result) return null;
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={modal.overlay}>
        <View style={modal.card}>
          <Text style={modal.icon}>✅</Text>
          <Text style={modal.title}>¡Acceso concedido!</Text>
          <Text style={modal.sub}>{result.bathroom_name || 'Baño'}</Text>

          <View style={modal.divider} />

          <View style={modal.row}>
            <Text style={modal.rowLabel}>Cobrado:</Text>
            <Text style={[modal.rowValue, { color: colors.accent }]}>
              -MXN ${Number(result.amount_charged || 0).toFixed(2)}
            </Text>
          </View>
          <View style={modal.row}>
            <Text style={modal.rowLabel}>Saldo restante:</Text>
            <Text style={[modal.rowValue, { color: colors.success }]}>
              MXN ${Number(result.remaining_balance || 0).toFixed(2)}
            </Text>
          </View>

          <TouchableOpacity style={modal.reviewBtn} onPress={onReview} activeOpacity={0.85}>
            <Text style={modal.reviewBtnText}>⭐ Calificar este baño</Text>
          </TouchableOpacity>

          <TouchableOpacity style={modal.closeBtn} onPress={onClose} activeOpacity={0.8}>
            <Text style={modal.closeBtnText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function QRScannerScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();

  const { bathroomId } = route.params || {};

  const [scanned, setScanned] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!permission?.granted) requestPermission();
    _startScanLine();
  }, []);

  function _startScanLine() {
    scanLineAnim.setValue(0);
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(scanLineAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }

  function _shake() {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  }

  async function _handleBarCodeScanned({ type, data }) {
    if (scanned || processing) return;
    setScanned(true);
    setProcessing(true);
    setErrorMsg(null);

    try {
      const result = await scanQR(data);
      setScanResult(result);
      setShowSuccess(true);
    } catch (err) {
      const msg = err?.response?.data?.detail || err?.response?.data?.error || err.message || 'Error al procesar el QR.';
      setErrorMsg(msg);
      _shake();
      // Allow rescan after error
      setTimeout(() => {
        setScanned(false);
        setErrorMsg(null);
      }, 3000);
    } finally {
      setProcessing(false);
    }
  }

  function _handleSuccessClose() {
    setShowSuccess(false);
    navigation.goBack();
  }

  function _handleReview() {
    setShowSuccess(false);
    navigation.navigate('Review', {
      bathroomId: scanResult?.bathroom_id || bathroomId,
      fromScan: true,
    });
  }

  if (!permission) {
    return (
      <View style={s.centered}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={s.centered}>
        <Text style={s.permIcon}>📷</Text>
        <Text style={s.permTitle}>Permiso de cámara requerido</Text>
        <Text style={s.permSub}>LOO necesita acceso a la cámara para escanear códigos QR.</Text>
        <TouchableOpacity style={s.permBtn} onPress={requestPermission} activeOpacity={0.85}>
          <Text style={s.permBtnText}>Conceder permiso</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.cancelLink} onPress={() => navigation.goBack()}>
          <Text style={s.cancelLinkText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const scanLineY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, SCAN_BOX - 4],
  });

  return (
    <View style={s.container}>
      {/* Full screen camera */}
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        onBarcodeScanned={!scanned ? _handleBarCodeScanned : undefined}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      />

      {/* Dark overlay – top */}
      <View style={[s.overlay, s.overlayTop]} />
      {/* Dark overlay – bottom */}
      <View style={[s.overlay, s.overlayBottom]} />
      {/* Dark overlay – left */}
      <View style={[s.overlay, s.overlayLeft]} />
      {/* Dark overlay – right */}
      <View style={[s.overlay, s.overlayRight]} />

      {/* Scan box */}
      <Animated.View
        style={[
          s.scanBox,
          { transform: [{ translateX: shakeAnim }] },
          errorMsg && s.scanBoxError,
        ]}
      >
        {/* Corners */}
        <View style={[s.corner, s.cornerTL]} />
        <View style={[s.corner, s.cornerTR]} />
        <View style={[s.corner, s.cornerBL]} />
        <View style={[s.corner, s.cornerBR]} />

        {/* Animated scan line */}
        {!processing && !scanned && (
          <Animated.View
            style={[s.scanLine, { transform: [{ translateY: scanLineY }] }]}
          />
        )}

        {/* Processing overlay */}
        {processing && (
          <View style={s.processingOverlay}>
            <ActivityIndicator color={colors.white} size="large" />
            <Text style={s.processingText}>Procesando...</Text>
          </View>
        )}
      </Animated.View>

      {/* Instruction text */}
      <View style={s.instructionContainer}>
        {errorMsg ? (
          <View style={s.errorBubble}>
            <Text style={s.errorBubbleText}>⚠️ {errorMsg}</Text>
          </View>
        ) : (
          <Text style={s.instructionText}>
            {processing ? 'Verificando acceso...' : 'Apunta al código QR del locatario'}
          </Text>
        )}
      </View>

      {/* Top bar */}
      <View style={[s.topBar, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={s.cancelBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <Text style={s.cancelBtnText}>✕ Cancelar</Text>
        </TouchableOpacity>
        <Text style={s.topTitle}>Escanear QR</Text>
        <View style={{ width: 80 }} />
      </View>

      {/* Success modal */}
      <SuccessModal
        visible={showSuccess}
        result={scanResult}
        onClose={_handleSuccessClose}
        onReview={_handleReview}
      />
    </View>
  );
}

const OVERLAY_H = (SCREEN_HEIGHT - SCAN_BOX) / 2;
const OVERLAY_W = (SCREEN_WIDTH - SCAN_BOX) / 2;

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centered: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },

  // Dark overlays around the scan box
  overlay: { position: 'absolute', backgroundColor: 'rgba(0,0,0,0.65)' },
  overlayTop: { top: 0, left: 0, right: 0, height: OVERLAY_H },
  overlayBottom: { bottom: 0, left: 0, right: 0, height: OVERLAY_H + 40 },
  overlayLeft: { top: OVERLAY_H, left: 0, width: OVERLAY_W, height: SCAN_BOX },
  overlayRight: { top: OVERLAY_H, right: 0, width: OVERLAY_W, height: SCAN_BOX },

  // Scan box
  scanBox: {
    position: 'absolute',
    top: OVERLAY_H,
    left: OVERLAY_W,
    width: SCAN_BOX,
    height: SCAN_BOX,
    overflow: 'hidden',
  },
  scanBoxError: {},
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: colors.white,
    borderWidth: 3,
  },
  cornerTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 6 },
  cornerTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 6 },
  cornerBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 6 },
  cornerBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 6 },

  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.accent,
    opacity: 0.85,
  },

  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  processingText: { color: colors.white, fontSize: 14, marginTop: 10, fontWeight: '600' },

  // Instruction
  instructionContainer: {
    position: 'absolute',
    top: OVERLAY_H + SCAN_BOX + 28,
    left: 32,
    right: 32,
    alignItems: 'center',
  },
  instructionText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  errorBubble: {
    backgroundColor: colors.errorBg,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.errorBorder,
  },
  errorBubbleText: { color: colors.error, fontSize: 13, fontWeight: '600', textAlign: 'center' },

  // Top bar
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  cancelBtn: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  cancelBtnText: { color: colors.white, fontSize: 14, fontWeight: '600' },
  topTitle: { color: colors.white, fontSize: 17, fontWeight: '700' },

  // Permission screen
  permIcon: { fontSize: 64, marginBottom: 16 },
  permTitle: { fontSize: 22, fontWeight: '800', color: colors.white, marginBottom: 8, textAlign: 'center' },
  permSub: { fontSize: 14, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: 28 },
  permBtn: {
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 14,
    marginBottom: 12,
  },
  permBtnText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  cancelLink: { paddingVertical: 10 },
  cancelLinkText: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
});

const modal = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 28,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 16,
  },
  icon: { fontSize: 64, marginBottom: 12 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 4 },
  sub: { fontSize: 14, color: colors.textSecondary, marginBottom: 16 },
  divider: { width: '100%', height: 1, backgroundColor: colors.border, marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 8 },
  rowLabel: { fontSize: 14, color: colors.textSecondary },
  rowValue: { fontSize: 15, fontWeight: '700' },
  reviewBtn: {
    width: '100%',
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  reviewBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  closeBtn: {
    paddingVertical: 12,
    marginTop: 8,
  },
  closeBtnText: { color: colors.textMuted, fontSize: 14 },
});
