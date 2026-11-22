import { XStack, Text } from 'tamagui';

/**
 * Discrete credit indicator. The ONLY billing chrome in the surface.
 *
 * Per the billing spec: shows remaining credits when licensed, nothing else.
 * It MUST NOT show distance, time, or pace — billing status is not navigation
 * chrome. When unlicensed it stays silent; the export gate surfaces the buy
 * prompt at the moment of intent, not here.
 */
export function CreditIndicator({ remaining }: { remaining: number }) {
  return (
    <XStack alignItems="center" gap="$1.5" opacity={0.85}>
      <Text color="$ghostMuted" fontSize={12}>
        ⛁
      </Text>
      <Text color="$ghostMuted" fontSize={12} fontWeight="700">
        {remaining} {remaining === 1 ? 'credit' : 'credits'}
      </Text>
    </XStack>
  );
}
