'use client';

import type { SurfaceStatus } from '@/lib/status';
import { Button, Text, XStack, YStack } from 'tamagui';
import { useEffect, useState } from 'react';
import { MapCanvas } from './map';

/** The five IxDF states — each one is honest about what actually happened. */
type Status = SurfaceStatus;

export default function Page() {
  const [status, setStatus] = useState<Status>('idle');
  const [cause, setCause] = useState('');

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      setStatus('loading');
      try {
        const res = await fetch('/api/health');
        if (!res.ok) throw new Error(`status ${res.status}`);
        await res.json();
        if (!cancelled) setStatus('success');
      } catch (error: unknown) {
        if (cancelled) return;
        setCause(error instanceof Error ? error.message : 'Unknown error');
        setStatus('error');
      }
    };
    void check();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen bg-ghostInk p-4">
      <YStack gap="$4" maxWidth={900}>
        <Text fontSize={28} fontWeight="800" color="$ghostLine">
          Ghost Tracks
        </Text>
        <Text color="$ghostText">Discover hidden shapes in city streets. Run art.</Text>

        <XStack gap="$3" alignItems="center">
          <Text color="$ghostMuted">API</Text>
          <Text color="$ghostText">{status}</Text>
        </XStack>

        {status === 'error' && (
          <YStack gap="$2">
            <Text color="$ghostDanger">{cause}</Text>
            <Button
              accessibilityLabel="Retry API check"
              onPress={() => {
                setCause('');
                setStatus('idle');
              }}
            >
              Retry
            </Button>
          </YStack>
        )}

        <MapCanvas />
      </YStack>
    </main>
  );
}
