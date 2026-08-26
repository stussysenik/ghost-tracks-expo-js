import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Polyline, type LatLng } from 'react-native-maps';
import type { LngLat } from '@/models';
import { bboxOf } from '@/models/geo';

interface Props {
  coordinates: LngLat[] | null;
  /** Map center when there is no route yet. */
  fallbackCenter: LngLat;
  /** Bump this to re-fit the camera to the current route. */
  fitSignal: number;
}

function toLatLng([lng, lat]: LngLat): LatLng {
  return { latitude: lat, longitude: lng };
}

/**
 * Exposes the native map so the screen can convert a screen-space stroke into
 * real coordinates (the drawing overlay lives in px; the map lives in lng/lat).
 */
export interface GhostMapHandle {
  /** Async screen(px) → lng/lat. */
  coordinateForPoint: (point: { x: number; y: number }) => Promise<LngLat>;
}

export const GhostMap = forwardRef<GhostMapHandle, Props>(function GhostMap(
  { coordinates, fallbackCenter, fitSignal },
  ref,
) {
  const mapRef = useRef<MapView>(null);

  useImperativeHandle(ref, () => ({
    coordinateForPoint: async (point) => {
      const ll = await mapRef.current?.coordinateForPoint(point);
      return [ll?.longitude ?? fallbackCenter[0], ll?.latitude ?? fallbackCenter[1]] as LngLat;
    },
  }));

  useEffect(() => {
    if (!coordinates || coordinates.length < 2) return;
    // Explicit region instead of fitToCoordinates: MKMapView's internal
    // fitting stalls Apple Maps tile loading on the simulator after a
    // city-to-city jump (blank grid). A plain region set does not.
    const [minLng, minLat, maxLng, maxLat] = bboxOf(coordinates);
    const latitudeDelta = (maxLat - minLat) * 1.6 || 0.02;
    const longitudeDelta = (maxLng - minLng) * 1.6 || 0.02;
    mapRef.current?.animateToRegion(
      {
        // Bias the center upward so the line clears the bottom sheet.
        latitude: (minLat + maxLat) / 2 + latitudeDelta * 0.1,
        longitude: (minLng + maxLng) / 2,
        latitudeDelta,
        longitudeDelta,
      },
      0,
    );
  }, [coordinates, fitSignal]);

  return (
    <MapView
      ref={mapRef}
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      style={StyleSheet.absoluteFill}
      showsUserLocation
      showsMyLocationButton={false}
      showsCompass={false}
      toolbarEnabled={false}
      initialRegion={{
        latitude: fallbackCenter[1],
        longitude: fallbackCenter[0],
        latitudeDelta: 0.04,
        longitudeDelta: 0.04,
      }}
    >
      {coordinates && coordinates.length >= 2 && (
        <Polyline
          coordinates={coordinates.map(toLatLng)}
          strokeColor="#E8FF59"
          strokeWidth={5}
          lineCap="round"
          lineJoin="round"
        />
      )}
    </MapView>
  );
});
