import { XStack, Text, YStack } from 'tamagui';
import type { GradeTone, RouteGrades } from '@ghost/core/lib/grading/contract';

const TONE_COLOR: Record<GradeTone, string> = {
  good: '#34D399',
  warn: '#FBBF24',
  bad: '#FF6B6B',
  neutral: '#9B9BA8',
};

function Badge({ label, tone }: { label: string; tone: GradeTone }) {
  return (
    <XStack
      backgroundColor="$ghostSurface"
      borderRadius="$4"
      paddingHorizontal="$2"
      paddingVertical="$1"
      alignItems="center"
    >
      <Text color={TONE_COLOR[tone]} fontSize={12} fontWeight="700">
        {label}
      </Text>
    </XStack>
  );
}

/** Renders the three honest-grading badges (loop, distance, repeat). */
export function Grades({ grades }: { grades: RouteGrades }) {
  return (
    <YStack gap="$1">
      <XStack gap="$2" flexWrap="wrap">
        <Badge label={grades.loop.label} tone={grades.loop.tone} />
        <Badge label={grades.distance.label} tone={grades.distance.tone} />
        <Badge label={grades.repeat.label} tone={grades.repeat.tone} />
      </XStack>
    </YStack>
  );
}
