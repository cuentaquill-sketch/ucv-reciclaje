import { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';

import { ChevronDown } from 'lucide-react-native';
import { getPuntosReciclaje } from '@/mvc/Controller';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

type MaterialType = 'todos' | 'plastico' | 'papel' | 'vidrio' | 'metal' | 'organico' | 'electronicos';

interface FilterOption {
  value: MaterialType;
  label: string;
  color: string;
}

const filterOptions: FilterOption[] = [
  { value: 'todos', label: 'Todos los Materiales', color: '#6b7280' },
  { value: 'plastico', label: 'Plástico', color: '#3b82f6' },
  { value: 'papel', label: 'Papel', color: '#f59e0b' },
];

export default function MapaScreen() {
  const [selectedFilter, setSelectedFilter] = useState<MaterialType>('todos');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const isWeb = Platform.OS === 'web';
  const puntos = getPuntosReciclaje();
  const [userRegion, setUserRegion] = useState<any>(null);
  const CAMPUS_LOS_OLIVOS = { latitude: -11.9639, longitude: -77.0505, latitudeDelta: 0.01, longitudeDelta: 0.01 };
  useEffect(() => {
    if (isWeb) return;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({});
      setUserRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    })();
  }, [isWeb]);
  const filtered = useMemo(() => {
    if (selectedFilter === 'todos') return puntos;
    return puntos.filter(p => p.tipo_residuo === selectedFilter);
  }, [puntos, selectedFilter]);
  

  const selectedOption = filterOptions.find(opt => opt.value === selectedFilter);

  return (
    <View style={styles.container}>
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setIsFilterOpen(!isFilterOpen)}>
          <View style={[styles.colorIndicator, { backgroundColor: selectedOption?.color }]} />
          <Text style={styles.filterButtonText}>{selectedOption?.label}</Text>
          <ChevronDown size={20} color="#374151" />
        </TouchableOpacity>

        {isFilterOpen && (
          <View style={styles.filterDropdown}>
            <ScrollView style={styles.filterList}>
              {filterOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.filterOption,
                    selectedFilter === option.value && styles.filterOptionSelected
                  ]}
                  onPress={() => {
                    setSelectedFilter(option.value);
                    setIsFilterOpen(false);
                  }}>
                  <View style={[styles.colorIndicator, { backgroundColor: option.color }]} />
                  <Text style={styles.filterOptionText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {isWeb ? (
        <View style={styles.mapPlaceholder}>
          <Text style={styles.mapPlaceholderText}>Mapa Interactivo</Text>
          <Text style={styles.mapSubtext}>Placeholder de geolocalización y puntos de reciclaje (RF1)</Text>
          <Text style={styles.mapSubtext}>Filtro activo: {selectedOption?.label}</Text>
        </View>
      ) : (
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={userRegion ?? CAMPUS_LOS_OLIVOS}>
            <Marker coordinate={{ latitude: CAMPUS_LOS_OLIVOS.latitude, longitude: CAMPUS_LOS_OLIVOS.longitude }} title="UCV Los Olivos" description="Campus principal" />
            {filtered.map((p: any) => (
              <Marker key={p.id} coordinate={{ latitude: p.latitud, longitude: p.longitud }} title={p.nombre} description={`Tipo: ${p.tipo_residuo}`} />
            ))}
          </MapView>
        </View>
      )}

      <View style={styles.infoPanel}>
        <Text style={styles.infoPanelTitle}>Puntos de Reciclaje Cercanos</Text>
        <View style={styles.pointsList}>
          <Text style={styles.pointsText}>
            Los puntos de reciclaje se mostrarán en el mapa según el material seleccionado
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  filterContainer: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    zIndex: 1000,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  colorIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  filterButtonText: {
    flex: 1,
    fontSize: 16,
    color: '#1f2937',
    fontWeight: '500',
  },
  filterDropdown: {
    position: 'absolute',
    top: 72,
    left: 16,
    right: 16,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    maxHeight: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  filterList: {
    maxHeight: 300,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  filterOptionSelected: {
    backgroundColor: '#f0fdf4',
  },
  filterOptionText: {
    fontSize: 16,
    color: '#1f2937',
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e5e7eb',
    margin: 16,
    borderRadius: 12,
    padding: 24,
  },
  mapContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#e5e7eb',
  },
  map: {
    flex: 1,
  },
  mapPlaceholderText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  mapSubtext: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 4,
  },
  infoPanel: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  infoPanelTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  pointsList: {
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  pointsText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
});
