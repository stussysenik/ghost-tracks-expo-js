# swift-ghost-tracks (origin)

- Origin: https://github.com/stussysenik/swift-ghost-tracks
- Local: `~/Desktop/swift-ghost-tracks` · `feature/continue` · clean · last commit 2026-06-27
- Was: SwiftUI iOS 17+, TCA 1.17, MapKit, Swift OpenAPI Runtime, XcodeGen. Stale WIP.

## What it proved
- The only native Swift client: `GhostTracks/{App,Features,Views,Models,APIClient}/`.
- Motion polish worth porting: `Motion/Animation+GSAP.swift`, `Motion/Shimmer.swift`,
  `RouteRevealCanvas.swift`.
- A generated OpenAPI client — evidence that one wire contract matters.

## Disposition
- Swift is superseded by Expo on mobile; `packages/contracts` is the contract a
  future native client would regenerate against.
- Motion patterns are reference for the native surface, not imported code.
