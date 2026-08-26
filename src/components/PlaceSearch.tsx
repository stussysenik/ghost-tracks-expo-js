import { XStack, Input, Button, Text } from 'tamagui';

/** Dumb search field: type a place ("Berlin"), summon its streets. */
export function PlaceSearch({
  value,
  onChange,
  onSubmit,
  busy,
}: {
  value: string;
  onChange: (t: string) => void;
  onSubmit: () => void;
  busy?: boolean;
}) {
  const empty = value.trim().length === 0;
  return (
    <XStack gap="$2" alignItems="center">
      <Input
        flex={1}
        size="$3"
        backgroundColor="$ghostSurface"
        borderColor="#23232C"
        color="$ghostText"
        placeholder="Anywhere on Earth… try Berlin"
        placeholderTextColor="#6B6B78"
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
      />
      <Button
        size="$3"
        backgroundColor="$ghostSurface"
        borderColor="#23232C"
        borderWidth={1}
        disabled={busy || empty}
        opacity={busy || empty ? 0.5 : 1}
        onPress={onSubmit}
      >
        <Text color="$ghostText" fontWeight="600">
          {busy ? '…' : 'Find'}
        </Text>
      </Button>
    </XStack>
  );
}
