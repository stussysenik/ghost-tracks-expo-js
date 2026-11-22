import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Polyline, type LatLng, type Region } from 'react-native-maps';
import type { LngLat } from '@ghost/core/models';
import { bboxOf } from '@ghost/core/models/geo';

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
 * Region framing a route in the upper visible map area (the bottom sheet
 * covers the lower ~45%, so the center biases south of the route).
 */
function regionFor(coordinates: readonly LngLat[], fallback: LngLat): Region {
  if (coordinates.length < 2) {
    return {
      latitude: fallback[1],
      longitude: fallback[0],
      latitudeDelta: 0.04,
      longitudeDelta: 0.04,
    };
  }
  const [minLng, minLat, maxLng, maxLat] = bboxOf(coordinates);
  const latitudeDelta = (maxLat - minLat) * 1.6 || 0.02;
  const longitudeDelta = (maxLng - minLng) * 1.6 || 0.02;
  return {
    latitude: (minLat + maxLat) / 2 - latitudeDelta * 0.12,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta,
    longitudeDelta,
  };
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

  // Remount per route: on the new architecture, overlays and camera commands
  // sent to an already-mounted MKMapView are silently dropped after hot
  // reloads (react-native-maps Fabric race). A fresh mount with the line and
  // region baked into the initial commit renders reliably. The first
  // coordinate identifies the route; Re-fit (fitSignal) re-positions only.
  const routeKey =
    coordinates && coordinates.length >= 2
      ? `r-${coordinates.length}-${coordinates[0][0]}-${coordinates[0][1]}`
      : 'empty';
  const region = regionFor(coordinates ?? [], fallbackCenter);

  useEffect(() => {
    if (!coordinates || coordinates.length < 2) return;
    mapRef.current?.animateToRegion(regionFor(coordinates, fallbackCenter), 0);
    // Deliberate: re-run on remount (routeKey) and Re-fit only — a fresh
    // native view honors camera commands; a long-lived one may drop them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey, fitSignal]);

  return (
    <MapView
      key={routeKey}
      ref={mapRef}
      provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      style={StyleSheet.absoluteFill}
      showsUserLocation
      showsMyLocationButton={false}
      showsCompass={false}
      toolbarEnabled={false}
      initialRegion={region}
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
