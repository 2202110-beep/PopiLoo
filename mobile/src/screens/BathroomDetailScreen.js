import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Linking,
  FlatList,
  Platform,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { getBathroomDetail, getReviews } from '../api/bathrooms';
import { getWallet } from '../api/payments';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = 260;

function Stars({ rating, size = 16 }) {
  const rounded = Math.round(rating || 0);
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Text key={i} style={{ fontSize: size, color: i <= rounded ? colors.starFilled : colors.starEmpty }}>
          ★
        </Text>
      ))}
    </View>
  );
}

function Initials({ name, size = 36 }) {
  const parts = (name || 'U U').split(' ');
  const letters = parts.slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  return (
    <View style={[reviewStyles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[reviewStyles.avatarText, { fontSize: size * 0.38 }]}>{letters}</Text>
    </View>
  );
}

function ReviewCard({ review }) {
  const date = review.created_at
    ? new Date(review.created_at).toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' })
    : '';
  return (
    <View style={reviewStyles.card}>
      <View style={reviewStyles.header}>
        <Initials name={review.user_name || review.user?.name || 'Usuario'} />
        <View style={{ marginLeft: 10, flex: 1 }}>
          <Text style={reviewStyles.name}>{review.user_name || review.user?.name || 'Usuario'}</Text>
          <Stars rating={review.rating} size={13} />
        </View>
        <Text style={reviewStyles.date}>{date}</Text>
      </View>
      {!!review.comment && <Text style={reviewStyles.comment}>{review.comment}</Text>}
    </View>
  );
}

export default function BathroomDetailScreen({ route, navigation }) {
  const { bathroomId } = route.params;
  const insets = useSafeAreaInsets();

  const [bathroom, setBathroom] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    _loadData();
  }, [bathroomId]);

  async function _loadData() {
    setLoading(true);
    setError(null);
    try {
      const [bathroomData, reviewsData, walletData] = await Promise.allSettled([
        getBathroomDetail(bathroomId),
        getReviews(bathroomId),
        getWallet(),
      ]);

      if (bathroomData.status === 'fulfilled') setBathroom(bathroomData.value);
      else throw new Error('No se pudo cargar el baño.');

      if (reviewsData.status === 'fulfilled') {
        const r = reviewsData.value;
        setReviews(Array.isArray(r) ? r : (r.results || []));
      }
      if (walletData.status === 'fulfilled') setWallet(walletData.value);
    } catch (e) {
      setError(e.message || 'Error al cargar los detalles.');
    } finally {
      setLoading(false);
    }
  }

  function _openMaps() {
    if (!bathroom) return;
    const lat = bathroom.latitude || bathroom.lat;
    const lng = bathroom.longitude || bathroom.lng;
    const label = encodeURIComponent(bathroom.name);
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
    });
    Linking.openURL(url).catch(() =>
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`)
    );
  }

  if (loading) {
    return (
      <View style={s.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={s.loadingText}>Cargando...</Text>
      </View>
    );
  }

  if (error || !bathroom) {
    return (
      <View style={s.centered}>
        <Text style={s.errorEmoji}>😕</Text>
        <Text style={s.errorText}>{error || 'No se encontró este baño.'}</Text>
        <TouchableOpacity style={s.retryBtn} onPress={_loadData}>
          <Text style={s.retryBtnText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const photos = bathroom.photos || [];
  const amenities = bathroom.amenities || [];
  const recentReviews = reviews.slice(0, 3);
  const walletBalance = wallet?.balance ?? 0;

  const heroUri = photos.length > 0 ? photos[photoIndex]?.url || photos[photoIndex] : null;

  return (
    <View style={s.flex}>
      <ScrollView style={s.flex} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Hero image */}
        <View style={s.heroContainer}>
          {heroUri ? (
            <Image source={{ uri: heroUri }} style={s.heroImage} resizeMode="cover" />
          ) : (
            <View style={s.heroPlaceholder}>
              <Text style={s.heroEmoji}>🚽</Text>
            </View>
          )}
          {/* Dark gradient overlay */}
          <View style={s.heroOverlay} />
          {/* Back button */}
          <TouchableOpacity
            style={[s.backBtn, { top: insets.top + 12 }]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Text style={s.backBtnText}>←</Text>
          </TouchableOpacity>
          {/* Availability badge on hero */}
          <View style={[
            s.heroBadge,
            { backgroundColor: bathroom.is_available ? colors.success : colors.accent }
          ]}>
            <Text style={s.heroBadgeText}>
              {bathroom.is_available ? 'Disponible ✓' : 'No disponible'}
            </Text>
          </View>
        </View>

        {/* Content */}
        <View style={s.content}>
          {/* Name + Address */}
          <View style={s.titleRow}>
            <View style={s.titleInfo}>
              <Text style={s.name}>{bathroom.name}</Text>
              <Text style={s.address}>{bathroom.address}</Text>
            </View>
            <View style={s.priceBadge}>
              <Text style={s.priceLabel}>MXN</Text>
              <Text style={s.priceValue}>${Number(bathroom.price || 0).toFixed(2)}</Text>
            </View>
          </View>

          {/* Rating row */}
          <View style={s.ratingRow}>
            <Stars rating={bathroom.rating || 0} />
            <Text style={s.ratingNum}>{Number(bathroom.rating || 0).toFixed(1)}</Text>
            <Text style={s.reviewCount}>({bathroom.review_count || 0} reseñas)</Text>
          </View>

          {/* Amenities */}
          {amenities.length > 0 && (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Servicios</Text>
              <View style={s.amenitiesGrid}>
                {amenities.map((a, i) => (
                  <View key={i} style={s.amenityChip}>
                    <Text style={s.amenityText}>{typeof a === 'string' ? a : a.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Description */}
          {!!bathroom.description && (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Descripción</Text>
              <Text style={s.description}>{bathroom.description}</Text>
            </View>
          )}

          {/* Photos horizontal scroll */}
          {photos.length > 1 && (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Fotos</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.photosScroll}>
                {photos.map((photo, i) => {
                  const uri = photo?.url || photo;
                  return (
                    <TouchableOpacity key={i} onPress={() => setPhotoIndex(i)} activeOpacity={0.85}>
                      <Image
                        source={{ uri }}
                        style={[s.thumbnail, i === photoIndex && s.thumbnailActive]}
                        resizeMode="cover"
                      />
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Directions button */}
          <TouchableOpacity style={s.directionsBtn} onPress={_openMaps} activeOpacity={0.85}>
            <Text style={s.directionsBtnEmoji}>📍</Text>
            <Text style={s.directionsBtnText}>Cómo llegar</Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={s.divider} />

          {/* Reviews section */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Reseñas recientes</Text>
            {recentReviews.length === 0 ? (
              <Text style={s.noReviews}>Aún no hay reseñas. ¡Sé el primero!</Text>
            ) : (
              recentReviews.map((r) => <ReviewCard key={r.id} review={r} />)
            )}
            {reviews.length > 3 && (
              <TouchableOpacity
                style={s.allReviewsBtn}
                onPress={() => navigation.navigate('Review', { bathroomId, allReviews: reviews })}
                activeOpacity={0.8}
              >
                <Text style={s.allReviewsBtnText}>Ver todas las reseñas ({reviews.length})</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Fixed bottom bar */}
      <View style={[s.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <View style={s.balanceRow}>
          <Text style={s.balanceLabel}>Saldo:</Text>
          <Text style={s.balanceValue}>MXN ${Number(walletBalance).toFixed(2)}</Text>
        </View>
        <TouchableOpacity
          style={[s.scanBtn, !bathroom.is_available && s.scanBtnDisabled]}
          onPress={() =>
            navigation.navigate('Escanear', { bathroomId })
          }
          activeOpacity={0.85}
          disabled={!bathroom.is_available}
        >
          <Text style={s.scanBtnEmoji}>📷</Text>
          <Text style={s.scanBtnText}>Escanear QR para entrar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  loadingText: { marginTop: 12, color: colors.textSecondary, fontSize: 14 },
  errorEmoji: { fontSize: 48, marginBottom: 12 },
  errorText: { color: colors.error, fontSize: 15, textAlign: 'center', marginBottom: 16 },
  retryBtn: { backgroundColor: colors.primary, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 },
  retryBtnText: { color: colors.white, fontWeight: '700' },

  heroContainer: { width: SCREEN_WIDTH, height: HERO_HEIGHT, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: { fontSize: 72 },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  backBtn: {
    position: 'absolute',
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  backBtnText: { color: colors.white, fontSize: 22, lineHeight: 28 },
  heroBadge: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  heroBadgeText: { color: colors.white, fontSize: 12, fontWeight: '700' },

  content: { padding: 20 },

  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  titleInfo: { flex: 1, marginRight: 12 },
  name: { fontSize: 22, fontWeight: '800', color: colors.text },
  address: { fontSize: 13, color: colors.textSecondary, marginTop: 3 },
  priceBadge: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
  },
  priceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '600' },
  priceValue: { color: colors.white, fontSize: 18, fontWeight: '800' },

  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  ratingNum: { fontSize: 14, fontWeight: '700', color: colors.text, marginLeft: 6 },
  reviewCount: { fontSize: 12, color: colors.textMuted, marginLeft: 4 },

  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 10 },

  amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amenityChip: {
    backgroundColor: colors.background,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  amenityText: { fontSize: 12, color: colors.text, fontWeight: '600' },

  description: { fontSize: 14, color: colors.textSecondary, lineHeight: 22 },

  photosScroll: { gap: 10, paddingRight: 4 },
  thumbnail: {
    width: 90,
    height: 70,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbnailActive: { borderColor: colors.accent },

  directionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    marginBottom: 20,
  },
  directionsBtnEmoji: { fontSize: 16, marginRight: 8 },
  directionsBtnText: { fontSize: 14, fontWeight: '700', color: colors.primary },

  divider: { height: 1, backgroundColor: colors.border, marginBottom: 20 },

  noReviews: { color: colors.textMuted, fontSize: 13, fontStyle: 'italic' },
  allReviewsBtn: { marginTop: 8, alignItems: 'center', paddingVertical: 10 },
  allReviewsBtnText: { color: colors.primary, fontSize: 14, fontWeight: '600' },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    paddingHorizontal: 20,
    paddingTop: 14,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 12,
  },
  balanceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  balanceLabel: { fontSize: 13, color: colors.textSecondary, marginRight: 6 },
  balanceValue: { fontSize: 16, fontWeight: '700', color: colors.primary },
  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderRadius: 14,
    paddingVertical: 14,
    gap: 8,
  },
  scanBtnDisabled: { backgroundColor: colors.textMuted },
  scanBtnEmoji: { fontSize: 20 },
  scanBtnText: { color: colors.white, fontSize: 16, fontWeight: '800' },
});

const reviewStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  avatar: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.white, fontWeight: '700' },
  name: { fontSize: 13, fontWeight: '700', color: colors.text },
  date: { fontSize: 11, color: colors.textMuted },
  comment: { fontSize: 13, color: colors.textSecondary, lineHeight: 20 },
});
