/** IxDF visibility of system status — one honest state per async surface. */
export type SurfaceStatus = 'idle' | 'loading' | 'empty' | 'error' | 'success';

const transitions: Readonly<Record<SurfaceStatus, readonly SurfaceStatus[]>> = {
  idle: ['loading'],
  loading: ['empty', 'error', 'success'],
  empty: ['idle'],
  error: ['idle'],
  success: ['idle'],
};

export function canTransition(from: SurfaceStatus, to: SurfaceStatus): boolean {
  return transitions[from].includes(to);
}
