import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Polyline, type LatLng } from 'react-native-maps';
import type { LngLat } from '@/models';

interface Props {
  coordinates: LngLat[] | null;
  /** Map center when there is no route yet. */
  fallbackCenter: LngLat;
  /** Bump this to re-fit the camera to the current route. */
  fitSignal: number;
}

const EDGE_PADDING = { top: 80, right: 60, bottom: 220, left: 60 };

function toLatLng([lng, lat]: LngLat): LatLng {
  return { latitude: lat, longitude: lng };
}

export function GhostMap({ coordinates, fallbackCenter, fitSignal }: Props) {
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    if (!coordinates || coordinates.length < 2) return;
    mapRef.current?.fitToCoordinates(coordinates.map(toLatLng), {
      edgePadding: EDGE_PADDING,
      animated: true,
    });
  }, [coordinates, fitSignal]);

  return (
    <MapView
      ref={mapRef}
      provider={PROVIDER_GOOGLE}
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
}
