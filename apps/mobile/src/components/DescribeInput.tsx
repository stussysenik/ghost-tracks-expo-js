import { XStack, Input, Button } from 'tamagui';

export function DescribeInput({
  value,
  onChange,
  onSubmit,
  disabled,
}: {
  value: string;
  onChange: (t: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}) {
  return (
    <XStack gap="$2" alignItems="center">
      <Input
        flex={1}
        size="$4"
        backgroundColor="$ghostSurface"
        borderColor="#23232C"
        color="$ghostText"
        placeholder="Describe a shape… e.g. a running fox"
        placeholderTextColor="#6B6B78"
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        returnKeyType="go"
      />
      <Button
        size="$4"
        backgroundColor="$ghostLine"
        color="$ghostInk"
        fontWeight="800"
        disabled={disabled || value.trim().length === 0}
        opacity={disabled || value.trim().length === 0 ? 0.5 : 1}
        onPress={onSubmit}
      >
        Draw
      </Button>
    </XStack>
  );
}
