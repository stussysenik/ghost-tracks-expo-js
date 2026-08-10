import { XStack, Button } from 'tamagui';
import type { GenMode } from '@/viewmodels/generationMachine';

export function ModeSwitcher({
  mode,
  onChange,
}: {
  mode: GenMode;
  onChange: (m: GenMode) => void;
}) {
  return (
    <XStack
      backgroundColor="$ghostSurface"
      borderRadius="$10"
      padding="$1"
      gap="$1"
      alignSelf="center"
    >
      {(['generate', 'describe', 'draw'] as const).map((m) => (
        <Button
          key={m}
          size="$3"
          borderRadius="$10"
          chromeless={mode !== m}
          backgroundColor={mode === m ? '$ghostLine' : 'transparent'}
          color={mode === m ? '$ghostInk' : '$ghostMuted'}
          fontWeight="700"
          onPress={() => onChange(m)}
        >
          {m === 'generate' ? 'Generate' : m === 'describe' ? 'Describe' : 'Draw'}
        </Button>
      ))}
    </XStack>
  );
}
