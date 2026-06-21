/** Typed domain errors so the UI can react precisely (retry, regenerate, …). */

export type IdeationErrorKind =
  | 'provider_unavailable'
  | 'invalid_output'
  | 'empty';

export class IdeationError extends Error {
  readonly kind: IdeationErrorKind;
  constructor(kind: IdeationErrorKind, message: string) {
    super(message);
    this.name = 'IdeationError';
    this.kind = kind;
  }
}

export type RoutingErrorKind =
  | 'provider_unavailable'
  | 'unroutable_segment'
  | 'empty';

export class RoutingError extends Error {
  readonly kind: RoutingErrorKind;
  /** Index of the control-point segment that failed, when known. */
  readonly segmentIndex?: number;
  constructor(kind: RoutingErrorKind, message: string, segmentIndex?: number) {
    super(message);
    this.name = 'RoutingError';
    this.kind = kind;
    this.segmentIndex = segmentIndex;
  }
}
