import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack, XStack, Button, Text, ScrollView } from 'tamagui';
import type { LngLat } from '@ghost/core/models';
import { useRunTracking } from '@/viewmodels/useRunTracking';
import { formatClock, formatPace } from '@ghost/core/lib/run/stats';
import { GhostMap } from '@/components';

/**
 * The active-run surface — the only place measured distance/pace/elapsed are
 * shown (Law 2). A live readback over a map that traces the breadcrumb. Start
 * begins the GPS subscription; pause/resume keep the clock honest; stop ends
 * the run. All numbers come from computeRunStats; this screen just renders.
 */
export default function RunScreen() {
  const insets = useSafeAreaInsets();
  const run = useRunTracking();

  const fixes = run.state.fixes.map((f) => f.position) as LngLat[];
  const showingFixes = fixes.length >= 2 ? fixes : null;

  const isRunning = run.state.status === 'running';
  const isPaused = run.state.status === 'paused';
  const isStopped = run.state.status === 'stopped';
  const idle = run.state.status === 'idle';

  return (
    <YStack flex={1} backgroundColor="$ghostInk">
      <GhostMap coordinates={showingFixes} fallbackCenter={[14.42, 50.08]} fitSignal={fixes.length} />

      <ScrollView
        position="absolute"
        left={0}
        right={0}
        bottom={0}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
      >
        <YStack
          marginHorizontal="$4"
          marginBottom="$3"
          padding="$4"
          gap="$3"
          backgroundColor="$ghostSurface"
          borderRadius="$8"
        >
          <XStack justifyContent="space-between" alignItems="flex-end">
            <YStack>
              <Text color="$ghostMuted" fontSize={12}>Distance</Text>
              <Text color="$ghostText" fontSize={32} fontWeight="900">
                {(run.stats.distanceMeters / 1000).toFixed(2)}
                <Text fontSize={16} color="$ghostMuted"> km</Text>
              </Text>
            </YStack>
            <YStack alignItems="flex-end">
              <Text color="$ghostMuted" fontSize={12}>Elapsed</Text>
              <Text color="$ghostText" fontSize={26} fontWeight="800">
                {formatClock(run.stats.elapsedSeconds)}
              </Text>
            </YStack>
          </XStack>

          <XStack justifyContent="space-between">
            <YStack>
              <Text color="$ghostMuted" fontSize={12}>Current pace</Text>
              <Text color="$ghostLine" fontSize={22} fontWeight="800">
                {formatPace(run.stats.currentPaceMinPerKm)}
              </Text>
            </YStack>
            <YStack alignItems="flex-end">
              <Text color="$ghostMuted" fontSize={12}>Avg pace</Text>
              <Text color="$ghostText" fontSize={22} fontWeight="800">
                {formatPace(run.stats.averagePaceMinPerKm)}
              </Text>
            </YStack>
          </XStack>

          <XStack gap="$2">
            {idle && (
              <Button
                flex={1}
                size="$5"
                backgroundColor="$ghostLine"
                color="$ghostInk"
                fontWeight="800"
                onPress={() => void run.start()}
              >
                Start run
              </Button>
            )}
            {isRunning && (
              <>
                <Button flex={1} size="$5" backgroundColor="$ghostLine" color="$ghostInk" fontWeight="800" onPress={run.pause}>
                  Pause
                </Button>
                <Button flex={1} size="$5" backgroundColor="#23232C" color="$ghostText" fontWeight="800" onPress={run.stop}>
                  Stop
                </Button>
              </>
            )}
            {isPaused && (
              <>
                <Button flex={1} size="$5" backgroundColor="$ghostLine" color="$ghostInk" fontWeight="800" onPress={run.resume}>
                  Resume
                </Button>
                <Button flex={1} size="$5" backgroundColor="#23232C" color="$ghostText" fontWeight="800" onPress={run.stop}>
                  Stop
                </Button>
              </>
            )}
            {isStopped && (
              <Button flex={1} size="$5" backgroundColor="$ghostLine" color="$ghostInk" fontWeight="800" onPress={run.reset}>
                Done
              </Button>
            )}
          </XStack>
        </YStack>
      </ScrollView>
    </YStack>
  );
}
