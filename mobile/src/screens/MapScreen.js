import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  ScrollView,
  ActivityIndicator,
  Platform,
  Dimensions,
} from 'react-native';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { getNearbyBathrooms } from '../api/bathrooms';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PANEL_COLLAPSED = 80;
const PANEL_EXPANDED = 280;

const FILTERS = [
  { key: 'nearest', label: 'Más cercano' },
  { key: 'top_rated', label: 'Mejor calificado' },
  { key: 'cheapest', label: 'Más barato' },
];

function StarRow({ rating }) {
  return (
    <View style={s.starRow}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Text key={i} style={{ fontSize: 11, color: i <= Math.round(rating) ? colors.starFilled : colors.starEmpty }}>
          ★
        </Text>
      ))}
      <Text style={s.ratingText}>{Number(rating).toFixed(1)}</Text>
    </View>
  );
}

function markerColor(bathroom) {
  if (!bathroom.is_available) return colors.accent;
  if (!bathroom.rating || bathroom.review_count < 2) return colors.warning;
  return colors.success;
}

export default function MapScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);

  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [bathrooms, setBathrooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [activeFilter, setActiveFilter] = useState('nearest');

  const panelAnim = useRef(new Animated.Value(PANEL_COLLAPSED)).current;
  const panelExpanded = useRef(false);

  useEffect(() => {
    _requestLocation();
  }, []);

  async function _requestLocation() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setLocationError('Se necesita permiso de ubicación para mostrar baños cercanos.');
      return;
    }
    try {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLocation(loc.coords);
      _fetchBathrooms(loc.coords.latitude, loc.coords.longitude);
    } catch (e) {
      setLocationError('No se pudo obtener la ubicación.');
    }
  }

  async function _fetchBathrooms(lat, lng) {
    setLoading(true);
    try {
      const data = await getNearbyBathrooms(lat, lng, 5);
      const results = Array.isArray(data) ? data : (data.results || []);
      setBathrooms(results);
    } catch (e) {
      // Silently handle network errors on map
    } finally {
      setLoading(false);
    }
  }

  function _onRegionChangeComplete(region) {
    _fetchBathrooms(region.latitude, region.longitude);
  }

  function _sortedBathrooms() {
    const list = [...bathrooms];
    if (activeFilter === 'top_rated') return list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (activeFilter === 'cheapest') return list.sort((a, b) => (a.price || 0) - (b.price || 0));
    return list; // nearest is default from API
  }

  function _selectMarker(bathroom) {
    setSelected(bathroom);
    _expandPanel();
  }

  function _expandPanel() {
    panelExpanded.current = true;
    Animated.spring(panelAnim, {
      toValue: PANEL_EXPANDED,
      useNativeDriver: false,
      tension: 60,
      friction: 10,
    }).start();
  }

  function _collapsePanel() {
    panelExpanded.current = false;
    setSelected(null);
    Animated.spring(panelAnim, {
      toValue: PANEL_COLLAPSED,
      useNativeDriver: false,
      tension: 60,
      friction: 10,
    }).start();
  }

  const initialRegion = location
    ? {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }
    : {
        latitude: 20.6597,
        longitude: -103.3496,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };

  return (
    <View style={s.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={s.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
        onRegionChangeComplete={_onRegionChangeComplete}
        onPress={_collapsePanel}
      >
        {_sortedBathrooms().map((bathroom) => (
          <Marker
            key={bathroom.id}
            coordinate={{
              latitude: parseFloat(bathroom.latitude || bathroom.lat || 0),
              longitude: parseFloat(bathroom.longitude || bathroom.lng || 0),
            }}
            onPress={() => _selectMarker(bathroom)}
          >
            <View style={[s.markerContainer, { borderColor: markerColor(bathroom) }]}>
              <Text style={s.markerEmoji}>🚽</Text>
              <Text style={[s.markerPrice, { color: markerColor(bathroom) }]}>
                ${bathroom.price ? Number(bathroom.price).toFixed(0) : '?'}
              </Text>
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Search bar at top */}
      <View style={[s.searchBarContainer, { top: insets.top + 12 }]}>
        <TouchableOpacity
          style={s.searchBar}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Buscar')}
        >
          <Text style={s.searchIcon}>🔍</Text>
          <Text style={s.searchPlaceholder}>Buscar baños cercanos...</Text>
        </TouchableOpacity>
        {loading && (
          <ActivityIndicator
            style={s.loadingIndicator}
            color={colors.primary}
            size="small"
          />
        )}
      </View>

      {/* Filter chips */}
      <View style={[s.filterRow, { top: insets.top + 68 }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterScroll}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[s.filterChip, activeFilter === f.key && s.filterChipActive]}
              onPress={() => setActiveFilter(f.key)}
              activeOpacity={0.8}
            >
              <Text style={[s.filterChipText, activeFilter === f.key && s.filterChipTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Location permission error */}
      {locationError && (
        <View style={s.errorBanner}>
          <Text style={s.errorBannerText}>{locationError}</Text>
        </View>
      )}

      {/* Bottom panel */}
      <Animated.View style={[s.bottomPanel, { height: panelAnim }]}>
        {selected ? (
          // Selected bathroom card
          <View style={s.selectedCard}>
            <View style={s.panelHandle} />
            <View style={s.selectedCardContent}>
              <View style={s.selectedInfo}>
                <Text style={s.selectedName} numberOfLines={1}>{selected.name}</Text>
                <Text style={s.selectedAddress} numberOfLines={1}>{selected.address}</Text>
                <StarRow rating={selected.rating || 0} />
                <View style={s.selectedMeta}>
                  <View style={[s.priceBadge, { backgroundColor: colors.accent }]}>
                    <Text style={s.priceBadgeText}>
                      MXN ${Number(selected.price || 0).toFixed(2)}
                    </Text>
                  </View>
                  <View style={[
                    s.availBadge,
                    { backgroundColor: selected.is_available ? colors.successBg : colors.errorBg }
                  ]}>
                    <Text style={[
                      s.availText,
                      { color: selected.is_available ? colors.success : colors.error }
                    ]}>
                      {selected.is_available ? 'Disponible' : 'No disponible'}
                    </Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity
                style={s.detailBtn}
                onPress={() => navigation.navigate('BathroomDetail', { bathroomId: selected.id })}
                activeOpacity={0.85}
              >
                <Text style={s.detailBtnText}>Ver detalles</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          // Default collapsed panel
          <TouchableOpacity style={s.defaultPanel} onPress={_expandPanel} activeOpacity={0.9}>
            <View style={s.panelHandle} />
            <View style={s.defaultPanelRow}>
              <View>
                <Text style={s.defaultPanelCount}>
                  {bathrooms.length} baño{bathrooms.length !== 1 ? 's' : ''} cercano{bathrooms.length !== 1 ? 's' : ''}
                </Text>
                <Text style={s.defaultPanelSub}>Toca un marcador para ver detalles</Text>
              </View>
              <TouchableOpacity
                style={s.listBtn}
                onPress={() => navigation.navigate('Buscar')}
                activeOpacity={0.85}
              >
                <Text style={s.listBtnText}>Ver lista</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  map: { ...StyleSheet.absoluteFillObject },

  // Search bar
  searchBarContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchPlaceholder: { fontSize: 15, color: colors.textMuted, flex: 1 },
  loadingIndicator: { marginLeft: 10 },

  // Filters
  filterRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 9,
  },
  filterScroll: { paddingHorizontal: 16, gap: 8 },
  filterChip: {
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
  },
  filterChipText: { fontSize: 12, fontWeight: '600', color: colors.text },
  filterChipTextActive: { color: colors.white },

  // Marker
  markerContainer: {
    backgroundColor: colors.white,
    borderRadius: 10,
    borderWidth: 2,
    paddingHorizontal: 6,
    paddingVertical: 3,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
  markerEmoji: { fontSize: 18 },
  markerPrice: { fontSize: 10, fontWeight: '700', marginTop: 1 },

  // Error banner
  errorBanner: {
    position: 'absolute',
    top: 140,
    left: 16,
    right: 16,
    backgroundColor: colors.errorBg,
    borderRadius: 10,
    padding: 12,
    zIndex: 20,
    borderWidth: 1,
    borderColor: colors.errorBorder,
  },
  errorBannerText: { color: colors.error, fontSize: 13, textAlign: 'center' },

  // Bottom panel
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 16,
    overflow: 'hidden',
  },
  panelHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 6,
  },

  // Default panel (collapsed)
  defaultPanel: { flex: 1, paddingHorizontal: 20 },
  defaultPanelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  defaultPanelCount: { fontSize: 16, fontWeight: '700', color: colors.text },
  defaultPanelSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  listBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  listBtnText: { color: colors.white, fontWeight: '700', fontSize: 13 },

  // Selected card
  selectedCard: { flex: 1, paddingHorizontal: 20 },
  selectedCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
  },
  selectedInfo: { flex: 1, marginRight: 12 },
  selectedName: { fontSize: 16, fontWeight: '700', color: colors.text },
  selectedAddress: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  starRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  ratingText: { fontSize: 11, color: colors.textSecondary, marginLeft: 4 },
  selectedMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },
  priceBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  priceBadgeText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  availBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  availText: { fontSize: 11, fontWeight: '600' },
  detailBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 90,
  },
  detailBtnText: { color: colors.white, fontWeight: '700', fontSize: 13, textAlign: 'center' },
});
