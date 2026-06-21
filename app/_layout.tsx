import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ConvexProvider } from 'convex/react';
import { TamaguiProvider, Theme } from 'tamagui';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import config from '../tamagui.config';
import { convex } from '@/services/convex';

export default function RootLayout() {
  return (
    <ConvexProvider client={convex}>
      <TamaguiProvider config={config} defaultTheme="dark">
        <Theme name="dark">
          <SafeAreaProvider>
            <StatusBar style="light" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: '#0B0B0F' },
              }}
            >
              <Stack.Screen name="(tabs)" />
            </Stack>
          </SafeAreaProvider>
        </Theme>
      </TamaguiProvider>
    </ConvexProvider>
  );
}
