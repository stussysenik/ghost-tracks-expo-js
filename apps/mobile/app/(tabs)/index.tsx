import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack, XStack, Button, Text } from 'tamagui';
import type { BoundingBox, LngLat } from '@ghost/core/models';
import { bboxOf, padBbox } from '@ghost/core/models/geo';
import { DEMO_NEIGHBORHOODS } from '@ghost/core/models/neighborhoods';
import type { Neighborhood } from '@ghost/core/models/neighborhood';
import { useGeneration } from '@/viewmodels/useGeneration';
import { useRouteLibrary } from '@/viewmodels/useRouteLibrary';
import { useCredits } from '@/viewmodels/useCredits';
import { useDrawing } from '@/viewmodels/useDrawing';
import { useLocation } from '@/viewmodels/useLocation';
import { exportGpx } from '@/services/gpx';
import { gradeRoute } from '@ghost/core/lib/grading/contract';
import type { ScreenPoint } from '@ghost/core/lib/shape/draw';
import {
  GhostMap,
  type GhostMapHandle,
  ModeSwitcher,
  NeighborhoodPicker,
  PlaceSearch,
  SportPicker,
  DescribeInput,
  RouteActionBar,
  Grades,
  CreditIndicator,
  BuyCreditsPrompt,
  DrawOverlay,
  DrawPanel,
} from '@/components';

const PRAGUE: LngLat = [14.42, 50.08];

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const gen = useGeneration();
  const lib = useRouteLibrary();
  const credits = useCredits();
  const drawing = useDrawing();
  const location = useLocation();
  const [prompt, setPrompt] = useState('');
  const [placeQuery, setPlaceQuery] = useState('');
  const [placeBusy, setPlaceBusy] = useState(false);
  const [fitSignal, setFitSignal] = useState(0);
  const [showBuyCredits, setShowBuyCredits] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [drawingCoords, setDrawingCoords] = useState<LngLat[]>([]);

  const mapRef = useRef<GhostMapHandle>(null);
  // Center on the user once we have permission; fall back to Prague until the
  // onboarding ask resolves (no blank first paint).
  const center = location.state.position ?? PRAGUE;

  // The active route: a committed draw wins, otherwise the generated one.
  const route = drawing.state.route ?? gen.state.route;
  const busy = gen.state.status === 'generating';

  // Leaving draw mode clears the in-progress stroke.
  useEffect(() => {
    if (gen.state.mode !== 'draw') drawing.reset();
  }, [gen.state.mode, drawing]);

  // A new user lands in generate mode with no neighborhood chosen — default to
  // the first so the picker shows an active chip and Summon is usable immediately.
  useEffect(() => {
    if (gen.state.mode === 'generate' && !gen.state.neighborhoodSlug) {
      gen.selectNeighborhood(DEMO_NEIGHBORHOODS[0].slug);
    }
  }, [gen.state.mode, gen.state.neighborhoodSlug, gen]);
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

  /** Search OSM for the typed place and make it the active summon area. */
  async function handlePlaceSearch() {
    setPlaceBusy(true);
    try {
      await gen.searchNeighborhood(placeQuery);
    } finally {
      setPlaceBusy(false);
      setPlaceQuery('');
    }
  }

  /**
   * The export gate — the loss function's moment of truth.
   *
   * One GPX export costs exactly one credit, consumed server-side. If the
   * consume succeeds we export; if the balance is zero we surface the buy
   * prompt and export nothing. The app never decides its own credit — the
   * server does, atomically.
   */
  async function handleExport() {
    if (!route) return;
    const ok = await credits.consume();
    if (!ok) {
      setShowBuyCredits(true);
      return;
    }
    setExporting(true);
    try {
      await exportGpx(route);
    } finally {
      setExporting(false);
    }
  }

  async function handleBuyCredits() {
    const url = await credits.buyCredits(5);
    setShowBuyCredits(false);
    if (url) await Linking.openURL(url);
  }

  return (
    <YStack flex={1} backgroundColor="$ghostInk">
      <GhostMap
        ref={mapRef}
        coordinates={route?.coordinates ?? drawingCoords}
        fallbackCenter={center}
        fitSignal={fitSignal}
      />
      <DrawOverlay
        active={gen.state.mode === 'draw'}
        score={drawing.score}
        onStart={() => {
          drawing.start();
          setDrawingCoords([]);
        }}
        onPoint={(p: ScreenPoint) => {
          drawing.addPoint(p);
          // Live line: convert the screen stroke into map coordinates.
          void mapRef.current?.coordinateForPoint(p).then((ll: LngLat) => {
            return ll ? setDrawingCoords((prev) => [...prev, ll]) : undefined;
          });
        }}
        onEnd={() => {}}
      />

      <YStack
        position="absolute"
        left={0}
        right={0}
        bottom={0}
        paddingHorizontal="$4"
        paddingBottom={insets.bottom + 16}
        paddingTop="$4"
        gap="$3"
        backgroundColor="$ghostSurface"
        borderTopLeftRadius="$8"
        borderTopRightRadius="$8"
      >
        <ModeSwitcher mode={gen.state.mode} onChange={gen.setMode} />

        {gen.state.mode === 'draw' ? (
          <DrawPanel
            canCommit={drawing.canCommit}
            committed={drawing.state.status === 'committed'}
            onUndo={drawing.undo}
            onClear={drawing.reset}
            onCommit={() => {
              // Fit the finished stroke into the area it was drawn in. The
              // committed route lands exactly under the line the user traced.
              const drawn = padBbox(bboxOf(drawingCoords.length ? drawingCoords : [center, center]));
              drawing.commit(drawn as BoundingBox, {
                name: 'My drawing',
                emoji: '✏️',
                neighborhoodSlug: gen.state.neighborhoodSlug ?? 'demo',
              });
              setDrawingCoords([]);
            }}
          />
        ) : gen.state.mode === 'generate' ? (
          <YStack gap="$3">
            <SportPicker selected={gen.state.sport} onSelect={gen.selectSport} />
            <PlaceSearch
              value={placeQuery}
              onChange={setPlaceQuery}
              onSubmit={handlePlaceSearch}
              busy={placeBusy}
            />
            <NeighborhoodPicker
              neighborhoods={gen.state.places.map((n: Neighborhood) => ({
                slug: n.slug,
                label: n.label,
                icon: n.icon,
              }))}
              selected={gen.state.neighborhoodSlug}
              onSelect={gen.selectNeighborhood}
            />
            <Button
              size="$5"
              backgroundColor="$ghostLine"
              color="$ghostInk"
              fontWeight="800"
              disabled={busy || !gen.canStart}
              opacity={busy || !gen.canStart ? 0.5 : 1}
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
            <ActivityIndicator color="$ghostLine" />
            <Text color="$ghostMuted">Tracing streets…</Text>
          </XStack>
        )}

        {gen.state.status === 'failure' && (
          <Text color="$ghostDanger" textAlign="center">
            Couldn’t draw that one. Try again.
          </Text>
        )}

        {route && grades && (
          <YStack gap="$2">
            <Grades grades={grades} />
            <RouteActionBar
              name={route.idea.name}
              emoji={route.idea.emoji}
              busy={busy || exporting}
              trailing={credits.licensed ? <CreditIndicator remaining={credits.remaining} /> : null}
              onRegenerate={() => gen.run({ prompt })}
              onSave={handleSave}
              onExport={handleExport}
              onRefit={() => setFitSignal((n) => n + 1)}
            />
            {showBuyCredits && (
              <BuyCreditsPrompt
                busy={exporting}
                onBuy={handleBuyCredits}
                onDismiss={() => setShowBuyCredits(false)}
              />
            )}
          </YStack>
        )}
      </YStack>
    </YStack>
  );
}
