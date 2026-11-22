import { YStack, XStack, Button, Text, Spinner } from 'tamagui';

/**
 * Shown by the export gate when the user has no remaining credit. The ONLY
 * place billing asks for money — at the moment of a deliberate export intent,
 * never as a banner. Dismissable; exports nothing until a credit is available.
 */
export function BuyCreditsPrompt({
  busy,
  onBuy,
  onDismiss,
}: {
  busy?: boolean;
  onBuy: () => void;
  onDismiss: () => void;
}) {
  return (
    <YStack
      backgroundColor="$ghostSurface"
      borderRadius="$6"
      padding="$4"
      gap="$3"
      borderWidth={1}
      borderColor="rgba(232,255,89,0.25)"
    >
      <Text color="$ghostText" fontWeight="800" fontSize={16}>
        Out of export credits
      </Text>
      <Text color="$ghostMuted" fontSize={13}>
        Each GPX export uses one credit. Buy a pack to keep sharing routes.
      </Text>
      <XStack gap="$2">
        <Button
          flex={1}
          size="$4"
          backgroundColor="$ghostLine"
          color="$ghostInk"
          fontWeight="800"
          disabled={busy}
          opacity={busy ? 0.5 : 1}
          onPress={onBuy}
        >
          {busy ? <Spinner color="$ghostInk" /> : 'Buy credits'}
        </Button>
        <Button
          flex={1}
          size="$4"
          backgroundColor="transparent"
          color="$ghostMuted"
          borderWidth={1}
          borderColor="$ghostMuted"
          disabled={busy}
          onPress={onDismiss}
        >
          Not now
        </Button>
      </XStack>
    </YStack>
  );
}
