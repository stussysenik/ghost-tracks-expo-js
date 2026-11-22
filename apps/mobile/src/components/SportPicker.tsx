import { ScrollView, XStack, Button, Text } from 'tamagui';
import { SPORT_PROFILES, type Sport } from '@ghost/core/models/shape';

/**
 * Sport selector for generate mode. The sport shapes the kind of route that's
 * summoned — loops for running/cycling, open tours for hiking/walking — so it
 * leads the flow. Dumb surface: renders the sport list, dispatches the choice.
 */
export function SportPicker({
  selected,
  onSelect,
}: {
  selected: Sport;
  onSelect: (sport: Sport) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <XStack gap="$2" paddingHorizontal="$1">
        {(Object.keys(SPORT_PROFILES) as Sport[]).map((sport) => {
          const profile = SPORT_PROFILES[sport];
          const active = sport === selected;
          return (
            <Button
              key={sport}
              size="$3"
              borderRadius="$8"
              backgroundColor={active ? '$ghostLine' : '$ghostSurface'}
              color={active ? '$ghostInk' : '$ghostText'}
              borderWidth={active ? 0 : 1}
              borderColor="#23232C"
              onPress={() => onSelect(sport)}
            >
              <Text>{profile.icon}</Text>
              <Text color={active ? '$ghostInk' : '$ghostText'} fontWeight="600">
                {profile.label}
              </Text>
            </Button>
          );
        })}
      </XStack>
    </ScrollView>
  );
}
