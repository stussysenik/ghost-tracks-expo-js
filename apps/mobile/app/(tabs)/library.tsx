import { FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { YStack, XStack, Text, Button } from 'tamagui';
import type { SavedRoute } from '@ghost/core/models';
import { useRouteLibrary } from '@/viewmodels/useRouteLibrary';
import { exportGpx } from '@/services/gpx';
import { savedRouteToGhost } from '@/services/mappers';

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const { routes, isLoading, remove } = useRouteLibrary();

  return (
    <YStack flex={1} backgroundColor="$ghostInk" paddingTop={insets.top + 12} paddingHorizontal="$4">
      <Text color="$ghostText" fontSize={28} fontWeight="900" marginBottom="$3">
        Your Ghosts
      </Text>

      {!isLoading && routes.length === 0 && (
        <YStack flex={1} alignItems="center" justifyContent="center" gap="$2">
          <Text fontSize={40}>👻</Text>
          <Text color="$ghostMuted">No saved routes yet.</Text>
          <Text color="$ghostMuted">Summon one in Discover, then tap Save.</Text>
        </YStack>
      )}

      <FlatList
        data={routes}
        keyExtractor={(r) => r.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, gap: 10 }}
        renderItem={({ item }) => <Row route={item} onDelete={() => remove(item.id)} />}
      />
    </YStack>
  );
}

function Row({ route, onDelete }: { route: SavedRoute; onDelete: () => void }) {
  return (
    <XStack
      backgroundColor="$ghostSurface"
      borderRadius="$6"
      padding="$3"
      alignItems="center"
      gap="$3"
    >
      <Text fontSize={26}>{route.emoji}</Text>
      <YStack flex={1}>
        <Text color="$ghostText" fontWeight="700" numberOfLines={1}>
          {route.name}
        </Text>
        <Text color="$ghostMuted" fontSize={12}>
          {route.neighborhoodSlug}
        </Text>
      </YStack>
      <Button size="$3" backgroundColor="$ghostLine" color="$ghostInk" fontWeight="800" onPress={() => exportGpx(savedRouteToGhost(route))}>
        Export
      </Button>
      <Button size="$3" chromeless color="#FF6B6B" onPress={onDelete}>
        Delete
      </Button>
    </XStack>
  );
}
