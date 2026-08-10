import { YStack, XStack, Button, Text } from 'tamagui';

/**
 * Draw-mode controls — a dumb surface. The overlay captures the stroke; this
 * just offers undo / clear / commit and reads the live commit-readiness flag
 * from the viewmodel. No map or touch logic here.
 */
export function DrawPanel({
  canCommit,
  committed,
  onUndo,
  onClear,
  onCommit,
}: {
  canCommit: boolean;
  committed: boolean;
  onUndo: () => void;
  onClear: () => void;
  onCommit: () => void;
}) {
  return (
    <YStack gap="$2">
      <Text color="$ghostMuted" fontSize={13} textAlign="center">
        {committed
          ? 'Committed — save or export it below.'
          : 'Trace any shape on the map with your finger.'}
      </Text>
      <XStack gap="$2">
        <Button
          flex={1}
          size="$4"
          backgroundColor="$ghostSurface"
          color="$ghostText"
          borderWidth={1}
          borderColor="#23232C"
          fontWeight="700"
          disabled={committed}
          opacity={committed ? 0.5 : 1}
          onPress={onUndo}
        >
          Undo
        </Button>
        <Button
          flex={1}
          size="$4"
          backgroundColor="$ghostSurface"
          color="#FF6B6B"
          borderWidth={1}
          borderColor="#23232C"
          fontWeight="700"
          disabled={committed}
          opacity={committed ? 0.5 : 1}
          onPress={onClear}
        >
          Clear
        </Button>
        <Button
          flex={2}
          size="$4"
          backgroundColor="$ghostLine"
          color="$ghostInk"
          fontWeight="800"
          disabled={!canCommit || committed}
          opacity={!canCommit || committed ? 0.5 : 1}
          onPress={onCommit}
        >
          {committed ? 'Committed ✓' : 'Commit shape'}
        </Button>
      </XStack>
    </YStack>
  );
}
