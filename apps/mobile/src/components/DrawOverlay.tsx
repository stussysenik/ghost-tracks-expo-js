import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { PanResponder } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import type { ScreenPoint, ShapeScore } from '@ghost/core/lib/shape/draw';

/**
 * Transparent capture surface drawn over the map in draw mode. It eats touch
 * events and turns the freehand stroke into raw screen points the viewmodel
 * scores live. The committed/in-progress line itself is rendered by GhostMap
 * (in lng/lat); this only captures + shows the live quality badge.
 *
 * When not active it passes touches through to the map (pan/zoom).
 */
export function DrawOverlay({
  active,
  score,
  onStart,
  onPoint,
  onEnd,
}: {
  active: boolean;
  score: ShapeScore | null;
  onStart: () => void;
  onPoint: (p: ScreenPoint) => void;
  onEnd: () => void;
}) {
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => active,
        onMoveShouldSetPanResponder: () => active,
        onPanResponderGrant: (e) => {
          onStart();
          onPoint({ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY });
        },
        onPanResponderMove: (e) => onPoint({ x: e.nativeEvent.locationX, y: e.nativeEvent.locationY }),
        onPanResponderRelease: onEnd,
        onPanResponderTerminate: onEnd,
      }),
    [active, onStart, onPoint, onEnd],
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={active ? 'auto' : 'none'}>
      {active && (
        <>
          <View style={StyleSheet.absoluteFill} {...responder.panHandlers} />
          <XStack position="absolute" top={48} left={0} right={0} justifyContent="center">
            <LiveBadge score={score} />
          </XStack>
        </>
      )}
    </View>
  );
}

function LiveBadge({ score }: { score: ShapeScore | null }) {
  const { label, color } = gradeFromScore(score);
  return (
    <YStack
      backgroundColor="$ghostSurface"
      borderRadius="$6"
      paddingHorizontal="$3"
      paddingVertical="$2"
      alignItems="center"
      gap="$1"
    >
      <Text color={color} fontSize={22} fontWeight="900">
        {label}
      </Text>
      {score && (
        <Text color="$ghostMuted" fontSize={11}>
          {score.closed ? 'closed loop' : 'open path'} · {score.selfIntersections} crossings
        </Text>
      )}
    </YStack>
  );
}

function gradeFromScore(score: ShapeScore | null): { label: string; color: string } {
  if (!score) return { label: '✏️ keep drawing', color: '#6B6B78' };
  const q = score.quality;
  if (q >= 0.75) return { label: 'S', color: '#E8FF59' };
  if (q >= 0.55) return { label: 'A', color: '#B8FF59' };
  if (q >= 0.35) return { label: 'B', color: '#FFD259' };
  return { label: 'C', color: '#FF6B6B' };
}
