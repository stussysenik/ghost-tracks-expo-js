import { useMemo, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack, XStack, Button, Text } from 'tamagui';
import type { LngLat } from '@/models';
import { useGeneration } from '@/viewmodels/useGeneration';
import { useRouteLibrary } from '@/viewmodels/useRouteLibrary';
import { exportGpx } from '@/services/gpx';
import { gradeRoute } from '@/lib/grading/contract';
import {
  GhostMap,
  ModeSwitcher,
  NeighborhoodPicker,
  DescribeInput,
  RouteActionBar,
  Grades,
} from '@/components';

const PRAGUE: LngLat = [14.42, 50.08];

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const gen = useGeneration();
  const lib = useRouteLibrary();
  const [prompt, setPrompt] = useState('');
  const [fitSignal, setFitSignal] = useState(0);

  const center = PRAGUE;

  const route = gen.state.route;
  const busy = gen.state.status === 'generating';
  const grades = useMemo(
    () =>
      route
        ? gradeRoute({
            isLoop: route.grading.isLoop,
            shapeIsClosed: route.grading.shapeIsClosed,
            distanceKm: route.grading.distanceKm,
            targetKm: route.grading.targetDistanceKm,
            bestEffort: route.grading.bestEffort,
            repeatRatio: route.grading.repeatRatio,
          })
        : null,
    [route],
  );

  async function handleSave() {
    if (route) await lib.save(route);
  }
  async function handleExport() {
    if (route) await exportGpx(route);
  }

  return (
    <YStack flex={1} backgroundColor="$ghostInk">
      <GhostMap coordinates={route?.coordinates ?? null} fallbackCenter={center} fitSignal={fitSignal} />

      <YStack
        position="absolute"
        left={0}
        right={0}
        bottom={0}
        paddingHorizontal="$4"
        paddingBottom={insets.bottom + 16}
        paddingTop="$4"
        gap="$3"
        backgroundColor="rgba(11,11,15,0.92)"
        borderTopLeftRadius="$8"
        borderTopRightRadius="$8"
      >
        <ModeSwitcher mode={gen.state.mode} onChange={gen.setMode} />

        {gen.state.mode === 'generate' ? (
          <YStack gap="$3">
            <NeighborhoodPicker
              neighborhoods={[]}
              selected={gen.state.neighborhoodSlug}
              onSelect={gen.selectNeighborhood}
            />
            <Button
              size="$5"
              backgroundColor="$ghostLine"
              color="$ghostInk"
              fontWeight="800"
              disabled={busy}
              opacity={busy ? 0.5 : 1}
              onPress={() => gen.run({})}
            >
              {busy ? 'Summoning…' : 'Summon a ghost route'}
            </Button>
          </YStack>
        ) : (
          <DescribeInput
            value={prompt}
            onChange={setPrompt}
            onSubmit={() => gen.run({ prompt })}
            disabled={busy}
          />
        )}

        {busy && (
          <XStack alignItems="center" gap="$2" justifyContent="center">
            <ActivityIndicator color="#E8FF59" />
            <Text color="$ghostMuted">Tracing streets…</Text>
          </XStack>
        )}

        {gen.state.status === 'failure' && (
          <Text color="#FF6B6B" textAlign="center">
            Couldn’t draw that one. Try again.
          </Text>
        )}

        {gen.state.status === 'success' && route && grades && (
          <YStack gap="$2">
            <Grades grades={grades} />
            <RouteActionBar
              name={route.idea.name}
              emoji={route.idea.emoji}
              busy={busy}
              onRegenerate={() => gen.run({ prompt })}
              onSave={handleSave}
              onExport={handleExport}
              onRefit={() => setFitSignal((n) => n + 1)}
            />
          </YStack>
        )}
      </YStack>
    </YStack>
  );
}
