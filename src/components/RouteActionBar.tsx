import { XStack, YStack, Button, Text } from 'tamagui';

/**
 * Actions for a generated route. Intentionally shows NO distance / time / pace —
 * the product is shape-first ("follow the line").
 */
export function RouteActionBar({
  name,
  emoji,
  onRegenerate,
  onSave,
  onExport,
  onRefit,
  busy,
}: {
  name: string;
  emoji: string;
  onRegenerate: () => void;
  onSave: () => void;
  onExport: () => void;
  onRefit: () => void;
  busy?: boolean;
}) {
  return (
    <YStack gap="$3">
      <XStack alignItems="center" gap="$2">
        <Text fontSize={24}>{emoji}</Text>
        <Text color="$ghostText" fontSize={18} fontWeight="800" flex={1} numberOfLines={1}>
          {name}
        </Text>
        <Button size="$2" chromeless color="$ghostMuted" onPress={onRefit}>
          Re-fit
        </Button>
      </XStack>
      <XStack gap="$2">
        <Button
          flex={1}
          size="$4"
          backgroundColor="$ghostSurface"
          color="$ghostText"
          disabled={busy}
          onPress={onRegenerate}
        >
          Regenerate
        </Button>
        <Button
          flex={1}
          size="$4"
          backgroundColor="$ghostSurface"
          color="$ghostText"
          disabled={busy}
          onPress={onSave}
        >
          Save
        </Button>
        <Button
          flex={1}
          size="$4"
          backgroundColor="$ghostLine"
          color="$ghostInk"
          fontWeight="800"
          disabled={busy}
          onPress={onExport}
        >
          Export
        </Button>
      </XStack>
    </YStack>
  );
}
