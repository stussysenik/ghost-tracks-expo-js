import { ScrollView, XStack, Button, Text } from 'tamagui';

export interface NeighborhoodChip {
  slug: string;
  label: string;
  icon: string;
}

export function NeighborhoodPicker({
  neighborhoods,
  selected,
  onSelect,
}: {
  neighborhoods: NeighborhoodChip[];
  selected: string | null;
  onSelect: (slug: string) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <XStack gap="$2" paddingHorizontal="$1">
        {neighborhoods.map((n) => {
          const active = n.slug === selected;
          return (
            <Button
              key={n.slug}
              size="$3"
              borderRadius="$8"
              backgroundColor={active ? '$ghostLine' : '$ghostSurface'}
              color={active ? '$ghostInk' : '$ghostText'}
              borderWidth={active ? 0 : 1}
              borderColor="#23232C"
              onPress={() => onSelect(n.slug)}
            >
              <Text>{n.icon}</Text>
              <Text color={active ? '$ghostInk' : '$ghostText'} fontWeight="600">
                {n.label}
              </Text>
            </Button>
          );
        })}
      </XStack>
    </ScrollView>
  );
}
