import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  ScrollView,
  Modal,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { searchBathrooms } from '../api/bathrooms';

const AMENITY_OPTIONS = [
  'Papel higiénico', 'Jabón', 'Secador de manos', 'Cambiador de bebés',
  'Accesible', 'Baño familiar', 'Agua caliente', 'Espejo',
];

function Stars({ rating, size = 13 }) {
  const r = Math.round(rating || 0);
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Text key={i} style={{ fontSize: size, color: i <= r ? colors.starFilled : colors.starEmpty }}>★</Text>
      ))}
    </View>
  );
}

function SkeletonCard() {
  return (
    <View style={skeleton.card}>
      <View style={skeleton.photo} />
      <View style={skeleton.info}>
        <View style={skeleton.line} />
        <View style={[skeleton.line, { width: '65%', marginTop: 8 }]} />
        <View style={[skeleton.line, { width: '40%', marginTop: 8 }]} />
      </View>
    </View>
  );
}

function BathroomCard({ bathroom, onPress }) {
  const photo = bathroom.photos?.[0]?.url || bathroom.photos?.[0] || null;
  return (
    <TouchableOpacity style={card.container} onPress={onPress} activeOpacity={0.85}>
      <View style={card.photoContainer}>
        {photo ? (
          <Image source={{ uri: photo }} style={card.photo} resizeMode="cover" />
        ) : (
          <View style={card.photoPlaceholder}>
            <Text style={card.photoEmoji}>🚽</Text>
          </View>
        )}
        <View style={[
          card.availBadge,
          { backgroundColor: bathroom.is_available ? colors.success : colors.accent },
        ]}>
          <Text style={card.availText}>
            {bathroom.is_available ? '✓ Disponible' : 'No disponible'}
          </Text>
        </View>
      </View>
      <View style={card.info}>
        <Text style={card.name} numberOfLines={1}>{bathroom.name}</Text>
        <Text style={card.address} numberOfLines={1}>{bathroom.address}</Text>
        <View style={card.metaRow}>
          <Stars rating={bathroom.rating || 0} />
          <Text style={card.rating}>{Number(bathroom.rating || 0).toFixed(1)}</Text>
          {bathroom.distance !== undefined && (
            <Text style={card.distance}>• {Number(bathroom.distance).toFixed(1)} km</Text>
          )}
        </View>
        <Text style={card.price}>MXN ${Number(bathroom.price || 0).toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function SearchScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const inputRef = useRef(null);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Filters
  const [priceMax, setPriceMax] = useState(100);
  const [ratingMin, setRatingMin] = useState(0);
  const [selectedAmenities, setSelectedAmenities] = useState([]);

  // Filter modal states
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showAmenitiesModal, setShowAmenitiesModal] = useState(false);

  // Temp filter values inside modals
  const [tempPrice, setTempPrice] = useState(100);
  const [tempRating, setTempRating] = useState(0);
  const [tempAmenities, setTempAmenities] = useState([]);

  const searchTimeout = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (query.length === 0 && !searched) return;
    searchTimeout.current = setTimeout(() => _doSearch(), 400);
    return () => clearTimeout(searchTimeout.current);
  }, [query, priceMax, ratingMin, selectedAmenities]);

  async function _doSearch() {
    setLoading(true);
    setSearched(true);
    try {
      const filters = {};
      if (priceMax < 100) filters.price_max = priceMax;
      if (ratingMin > 0) filters.rating_min = ratingMin;
      if (selectedAmenities.length > 0) filters.amenities = selectedAmenities.join(',');

      const data = await searchBathrooms(query, filters);
      const list = Array.isArray(data) ? data : (data.results || []);
      setResults(list);
    } catch (_) {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function _openPriceModal() { setTempPrice(priceMax); setShowPriceModal(true); }
  function _applyPrice() { setPriceMax(tempPrice); setShowPriceModal(false); }

  function _openRatingModal() { setTempRating(ratingMin); setShowRatingModal(true); }
  function _applyRating() { setRatingMin(tempRating); setShowRatingModal(false); }

  function _openAmenitiesModal() { setTempAmenities([...selectedAmenities]); setShowAmenitiesModal(true); }
  function _toggleTempAmenity(a) {
    setTempAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );
  }
  function _applyAmenities() { setSelectedAmenities(tempAmenities); setShowAmenitiesModal(false); }

  const activeFiltersCount =
    (priceMax < 100 ? 1 : 0) +
    (ratingMin > 0 ? 1 : 0) +
    selectedAmenities.length;

  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      {/* Search bar */}
      <View style={s.searchRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backBtnText}>←</Text>
        </TouchableOpacity>
        <View style={s.inputWrap}>
          <Text style={s.searchIcon}>🔍</Text>
          <TextInput
            ref={inputRef}
            style={s.input}
            placeholder="Buscar baños..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={_doSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} style={s.clearBtn}>
              <Text style={s.clearBtnText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter chips */}
      <View style={s.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterScroll}>
          <TouchableOpacity
            style={[s.chip, priceMax < 100 && s.chipActive]}
            onPress={_openPriceModal}
          >
            <Text style={[s.chipText, priceMax < 100 && s.chipTextActive]}>
              Precio {priceMax < 100 ? `≤$${priceMax}` : ''}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.chip, ratingMin > 0 && s.chipActive]}
            onPress={_openRatingModal}
          >
            <Text style={[s.chipText, ratingMin > 0 && s.chipTextActive]}>
              Calificación {ratingMin > 0 ? `≥${ratingMin}★` : ''}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.chip, selectedAmenities.length > 0 && s.chipActive]}
            onPress={_openAmenitiesModal}
          >
            <Text style={[s.chipText, selectedAmenities.length > 0 && s.chipTextActive]}>
              Amenidades {selectedAmenities.length > 0 ? `(${selectedAmenities.length})` : ''}
            </Text>
          </TouchableOpacity>

          {activeFiltersCount > 0 && (
            <TouchableOpacity
              style={[s.chip, s.chipClear]}
              onPress={() => {
                setPriceMax(100);
                setRatingMin(0);
                setSelectedAmenities([]);
              }}
            >
              <Text style={s.chipTextClear}>✕ Limpiar filtros</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>

      {/* Results */}
      {loading ? (
        <ScrollView contentContainerStyle={s.listContent}>
          {[1, 2, 3].map((k) => <SkeletonCard key={k} />)}
        </ScrollView>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={s.listContent}
          renderItem={({ item }) => (
            <BathroomCard
              bathroom={item}
              onPress={() => navigation.navigate('BathroomDetail', { bathroomId: item.id })}
            />
          )}
          ListEmptyComponent={
            searched ? (
              <View style={s.emptyState}>
                <Text style={s.emptyIcon}>🔍</Text>
                <Text style={s.emptyTitle}>No se encontraron baños</Text>
                <Text style={s.emptySub}>Intenta con otros términos o ajusta los filtros.</Text>
              </View>
            ) : (
              <View style={s.emptyState}>
                <Text style={s.emptyIcon}>🚽</Text>
                <Text style={s.emptyTitle}>Busca baños cercanos</Text>
                <Text style={s.emptySub}>Escribe una dirección, colonia o nombre del lugar.</Text>
              </View>
            )
          }
        />
      )}

      {/* Price filter modal */}
      <Modal visible={showPriceModal} transparent animationType="slide">
        <TouchableOpacity style={filter.overlay} onPress={() => setShowPriceModal(false)} activeOpacity={1}>
          <View style={filter.sheet}>
            <Text style={filter.title}>Precio máximo</Text>
            <Text style={filter.value}>MXN ${tempPrice}</Text>
            <View style={filter.priceButtons}>
              {[20, 30, 50, 80, 100].map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[filter.priceChip, tempPrice === p && filter.priceChipActive]}
                  onPress={() => setTempPrice(p)}
                >
                  <Text style={[filter.priceChipText, tempPrice === p && filter.priceChipTextActive]}>
                    ${p}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={filter.applyBtn} onPress={_applyPrice}>
              <Text style={filter.applyBtnText}>Aplicar</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Rating filter modal */}
      <Modal visible={showRatingModal} transparent animationType="slide">
        <TouchableOpacity style={filter.overlay} onPress={() => setShowRatingModal(false)} activeOpacity={1}>
          <View style={filter.sheet}>
            <Text style={filter.title}>Calificación mínima</Text>
            <View style={filter.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setTempRating(star)} style={filter.starBtn}>
                  <Text style={[filter.starText, { color: star <= tempRating ? colors.starFilled : colors.starEmpty }]}>
                    ★
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {tempRating > 0 && (
              <TouchableOpacity onPress={() => setTempRating(0)} style={filter.clearRating}>
                <Text style={filter.clearRatingText}>Sin filtro de calificación</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={filter.applyBtn} onPress={_applyRating}>
              <Text style={filter.applyBtnText}>Aplicar</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Amenities filter modal */}
      <Modal visible={showAmenitiesModal} transparent animationType="slide">
        <TouchableOpacity style={filter.overlay} onPress={() => setShowAmenitiesModal(false)} activeOpacity={1}>
          <View style={filter.sheet}>
            <Text style={filter.title}>Amenidades</Text>
            <View style={filter.amenitiesGrid}>
              {AMENITY_OPTIONS.map((a) => (
                <TouchableOpacity
                  key={a}
                  style={[filter.amenChip, tempAmenities.includes(a) && filter.amenChipActive]}
                  onPress={() => _toggleTempAmenity(a)}
                >
                  <Text style={[filter.amenChipText, tempAmenities.includes(a) && filter.amenChipTextActive]}>
                    {a}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={filter.applyBtn} onPress={_applyAmenities}>
              <Text style={filter.applyBtnText}>Aplicar ({tempAmenities.length} seleccionadas)</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: { padding: 6, marginRight: 8 },
  backBtnText: { fontSize: 22, color: colors.primary },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchIcon: { fontSize: 15, marginRight: 8 },
  input: { flex: 1, fontSize: 15, color: colors.text },
  clearBtn: { padding: 4 },
  clearBtnText: { color: colors.textMuted, fontSize: 14 },

  filterRow: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 10,
  },
  filterScroll: { paddingHorizontal: 16, gap: 8 },
  chip: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.text },
  chipTextActive: { color: colors.white },
  chipClear: { borderColor: colors.accent, backgroundColor: 'transparent' },
  chipTextClear: { fontSize: 12, fontWeight: '600', color: colors.accent },

  listContent: { padding: 16, paddingBottom: 100 },

  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 56, marginBottom: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginBottom: 6 },
  emptySub: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
});

const card = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  photoContainer: { width: 110, position: 'relative' },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 90,
  },
  photoEmoji: { fontSize: 32 },
  availBadge: {
    position: 'absolute',
    top: 8,
    left: 6,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  availText: { color: colors.white, fontSize: 9, fontWeight: '700' },
  info: { flex: 1, padding: 12 },
  name: { fontSize: 14, fontWeight: '700', color: colors.text },
  address: { fontSize: 11, color: colors.textSecondary, marginTop: 3 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
  rating: { fontSize: 11, color: colors.textSecondary, marginLeft: 4 },
  distance: { fontSize: 11, color: colors.textMuted },
  price: { fontSize: 15, fontWeight: '800', color: colors.accent, marginTop: 6 },
});

const skeleton = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    height: 90,
  },
  photo: { width: 110, backgroundColor: '#e2e8f0' },
  info: { flex: 1, padding: 12 },
  line: {
    height: 12,
    borderRadius: 6,
    backgroundColor: '#e2e8f0',
    width: '80%',
  },
});

const filter = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 20, textAlign: 'center' },
  value: { fontSize: 32, fontWeight: '800', color: colors.accent, textAlign: 'center', marginBottom: 16 },

  priceButtons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginBottom: 20 },
  priceChip: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  priceChipActive: { borderColor: colors.accent, backgroundColor: colors.accent },
  priceChipText: { fontSize: 15, fontWeight: '600', color: colors.text },
  priceChipTextActive: { color: colors.white },

  starsRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 16 },
  starBtn: { padding: 8 },
  starText: { fontSize: 36 },
  clearRating: { alignItems: 'center', marginBottom: 12 },
  clearRatingText: { color: colors.textMuted, fontSize: 13 },

  amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  amenChip: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  amenChipActive: { borderColor: colors.primary, backgroundColor: colors.primary },
  amenChipText: { fontSize: 12, fontWeight: '600', color: colors.text },
  amenChipTextActive: { color: colors.white },

  applyBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  applyBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
